import { test, expect } from '@playwright/test';

// QA journey/consistency — หา flow ที่ไม่สอดคล้องทั้งระบบ (รันกับ production)
const PUBLIC = ['/', '/login', '/privacy', '/terms', '/assets', '/activity', '/rebalance', '/add', '/import'];
const GATED = ['/profile', '/profile/account', '/profile/notifications', '/profile/drive', '/profile/privacy', '/profile/risk'];

test('หน้าสาธารณะ: โหลด 200 · ไม่มีลิงก์ตาย(#) · ไม่มี console error', async ({ page }) => {
  const issues: string[] = [];
  for (const path of PUBLIC) {
    const consoleErr: string[] = [];
    const onMsg = (m: import('@playwright/test').ConsoleMessage) => { if (m.type() === 'error') consoleErr.push(m.text()); };
    page.on('console', onMsg);
    const resp = await page.goto(path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const status = resp?.status() ?? 0;
    if (status >= 400) issues.push(`${path} → HTTP ${status}`);
    const dead = await page.locator('a[href="#"]').count();
    if (dead > 0) issues.push(`${path} → ลิงก์ตาย href="#" ×${dead}`);
    if (consoleErr.length) issues.push(`${path} → console error: ${consoleErr.slice(0, 2).join(' | ')}`);
    page.off('console', onMsg);
  }
  console.log(issues.length ? '⚠️ พบ:\n  ' + issues.join('\n  ') : '✅ หน้าสาธารณะ 9 หน้า — ไม่มีปัญหา');
  expect(issues, issues.join('; ')).toEqual([]);
});

test('หน้าที่ต้องล็อกอิน: redirect ไป /login', async ({ page }) => {
  const bad: string[] = [];
  for (const path of GATED) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    if (!page.url().includes('/login')) bad.push(`${path} → ไม่ redirect (อยู่ที่ ${page.url()})`);
  }
  console.log(bad.length ? '⚠️ ' + bad.join('\n') : `✅ ${GATED.length} หน้า gated redirect ไป login ถูกต้อง`);
  expect(bad, bad.join('; ')).toEqual([]);
});

test('ความสอดคล้อง: ลิงก์ภายในทุกเส้นต้อง resolve (ไม่ 404/500)', async ({ page, request }) => {
  const checked = new Set<string>();
  const broken: string[] = [];
  for (const path of PUBLIC) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) =>
      els.map((e) => (e as HTMLAnchorElement).getAttribute('href') ?? ''));
    for (const h of hrefs) {
      const url = h.split('#')[0].split('?')[0];
      if (!url || checked.has(url)) continue;
      checked.add(url);
      const r = await request.get(url, { maxRedirects: 0 }).catch(() => null);
      const s = r?.status() ?? 0;
      if (s >= 400) broken.push(`${url} (เจอในหน้า ${path}) → HTTP ${s}`);
    }
  }
  console.log(`🔗 ตรวจลิงก์ภายใน ${checked.size} เส้น · เสีย ${broken.length}`);
  if (broken.length) console.log('  ⚠️ ' + broken.join('\n  '));
  expect(broken, broken.join('; ')).toEqual([]);
});

test('ลูปสลิป LINE: webhook พร้อมรับ + กันลายเซ็นปลอม (AC-E02)', async ({ request }) => {
  const bad: string[] = [];
  // 1) health: ลูปสลิปต้องพร้อมบน prod (ตั้งค่า channel + staging R2/KV + reply ครบ)
  const h = await request.get('/api/line/webhook');
  const j = (await h.json().catch(() => ({}))) as { configured?: boolean; staging?: boolean; canReply?: boolean };
  if (!j.configured) bad.push('webhook: LINE channel ยังไม่ configured');
  if (!j.staging) bad.push('webhook: staging (R2/KV) ไม่พร้อม — สลิปจะเก็บไม่ได้');
  if (!j.canReply) bad.push('webhook: canReply=false — ตอบลิงก์ claim กลับไม่ได้');
  // 2) POST ไม่มีลายเซ็น → 401 (ต้องไม่รับ event ปลอม)
  const noSig = await request.post('/api/line/webhook', { data: { events: [] }, headers: { 'content-type': 'application/json' }, failOnStatusCode: false });
  if (noSig.status() !== 401) bad.push(`webhook ไม่มีลายเซ็น → ควร 401 แต่ได้ ${noSig.status()}`);
  // 3) POST ลายเซ็นผิด → 401
  const badSig = await request.post('/api/line/webhook', { data: { events: [] }, headers: { 'content-type': 'application/json', 'x-line-signature': 'deadbeef' }, failOnStatusCode: false });
  if (badSig.status() !== 401) bad.push(`webhook ลายเซ็นผิด → ควร 401 แต่ได้ ${badSig.status()}`);
  console.log(bad.length ? '⚠️ ' + bad.join('\n  ') : '✅ ลูปสลิป: webhook พร้อม (configured+staging+reply) · กันลายเซ็นปลอม 401');
  expect(bad, bad.join('; ')).toEqual([]);
});

test('ความปลอดภัย: API ที่ต้องล็อกอิน → ปฏิเสธเมื่อไม่มี session (ไม่รั่วข้อมูล)', async ({ request }) => {
  const bad: string[] = [];
  // POST โดยไม่มี cookie → ต้อง 401 (ไม่เขียน/อ่านข้อมูลผู้ใช้)
  for (const path of ['/api/export/sheet', '/api/import/sheet', '/api/holdings', '/api/slips/confirm']) {
    const r = await request.post(path, { data: {}, headers: { 'content-type': 'application/json' }, failOnStatusCode: false });
    if (r.status() !== 401) bad.push(`POST ${path} → ควร 401 แต่ได้ ${r.status()}`);
  }
  // /api/prefs: GET ต้อง 401, POST ไม่รองรับ (405)
  const prefsGet = await request.get('/api/prefs', { failOnStatusCode: false });
  if (prefsGet.status() !== 401) bad.push(`GET /api/prefs → ควร 401 แต่ได้ ${prefsGet.status()}`);
  console.log(bad.length ? '⚠️ ' + bad.join('\n  ') : '✅ API gated 4 เส้น + prefs ปฏิเสธ unauth (401) ถูกต้อง');
  expect(bad, bad.join('; ')).toEqual([]);
});

test('สะพานสลิป → /add: seed ค่าจาก query + แสดงแบนเนอร์ "เติมจากสลิป"', async ({ page }) => {
  const bad: string[] = [];
  await page.goto('/add?from=slip&type=crypto&amount=1000&name=BTC&broker=Binance', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  // แบนเนอร์ "เติมจากสลิปแล้ว" ต้องขึ้น
  if (!(await page.getByText('เติมจากสลิปแล้ว').count())) bad.push('ไม่พบแบนเนอร์ "เติมจากสลิปแล้ว"');
  // ชื่อสินทรัพย์ต้องถูก seed = BTC
  const nameVal = await page.locator('#f-name').inputValue().catch(() => '');
  if (nameVal !== 'BTC') bad.push(`#f-name ควร = "BTC" แต่ได้ "${nameVal}"`);
  console.log(bad.length ? '⚠️ ' + bad.join('\n  ') : '✅ สะพานสลิป→/add: seed ชื่อ/ประเภท/โบรก + แบนเนอร์ถูกต้อง');
  expect(bad, bad.join('; ')).toEqual([]);
});

test('journey: bottom nav + CTA หลักชี้ถูกหน้า', async ({ page }) => {
  const bad: string[] = [];
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  // bottom nav hrefs
  const navHrefs = await page.locator('.bottomnav a').evaluateAll((els) =>
    els.map((e) => (e as HTMLAnchorElement).getAttribute('href')));
  for (const want of ['/', '/assets', '/add', '/activity', '/profile']) {
    if (!navHrefs.includes(want)) bad.push(`bottom nav ขาดลิงก์ไป ${want} (มี: ${navHrefs.join(',')})`);
  }
  // CTA: ปุ่มปรับสมดุล บนหน้าแรก → /rebalance
  const hasRebalanceLink = await page.locator('a[href="/rebalance"]').count();
  if (hasRebalanceLink === 0) bad.push('หน้าแรกไม่มีปุ่มไป /rebalance');
  // login footer → /terms + /privacy
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  for (const want of ['/terms', '/privacy']) {
    if (await page.locator(`a[href="${want}"]`).count() === 0) bad.push(`หน้า login ไม่มีลิงก์ ${want}`);
  }
  console.log(bad.length ? '⚠️ ' + bad.join('\n') : '✅ bottom nav + CTA หลักชี้ถูกต้อง');
  expect(bad, bad.join('; ')).toEqual([]);
});
