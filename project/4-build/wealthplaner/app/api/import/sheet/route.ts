// นำเข้าพอร์ตจาก Google Sheet ของผู้ใช้ (CR-WPN-008 เฟส 3 · ใช้ Google token เดิมจาก F009)
// POST { url, commit? } — commit ไม่ใส่/false = พรีวิว (นับ+errors) · true = บันทึกลง Supabase
import { auth } from '@/auth.ts';
import { getGoogleAccessToken } from '@/lib/googleLink.ts';
import { parseSheetRef, readSheetValues } from '@/lib/sheetsRead.ts';
import { importSheetValues } from '@/lib/import.ts';
import { draftToDisplayAsset } from '@/lib/asset.ts';
import { insertHolding, updateHolding, listHoldings, resolveUserKey, supabaseConfigured } from '@/lib/supabase.ts';

export const runtime = 'edge';

export async function POST(req: Request): Promise<Response> {
  const session = await auth();
  if (!session?.user) return Response.json({ ok: false, reason: 'unauthenticated' }, { status: 401 });

  let body: { url?: string; commit?: boolean; gid?: string };
  try { body = (await req.json()) as typeof body; } catch { return new Response('bad request', { status: 400 }); }

  const ref = parseSheetRef(body.url ?? '');
  if (!ref) return Response.json({ ok: false, reason: 'ลิงก์ Google Sheet ไม่ถูกต้อง' }, { status: 400 });
  const gid = body.gid ?? ref.gid; // แท็บที่ผู้ใช้เลือก (ถ้ามี) ก่อน gid ในลิงก์

  const token = (session.provider === 'google' ? session.accessToken : undefined)
    ?? (session.lineUserId ? await getGoogleAccessToken(session.lineUserId) : null);
  if (!token) {
    return Response.json({ ok: false, reason: 'ยังไม่มีสิทธิ์ Google — เข้าสู่ระบบด้วย Google หรือเชื่อม Google ก่อน', needLink: true }, { status: 403 });
  }

  let values: string[][];
  let tabs: { gid: string; title: string }[] = [];
  let usedGid = '';
  try {
    ({ values, tabs, usedGid } = await readSheetValues(token, ref.id, gid));
  } catch (e) {
    const msg = String(e);
    console.error('[import/sheet] read error:', msg);
    // 401 = Google token หมดอายุ/ไม่ valid → ให้ผู้ใช้ login Google ใหม่ (token สดมีอายุ ~1 ชม.)
    if (msg.includes('Sheets API 401')) {
      return Response.json({ ok: false, reason: 'สิทธิ์ Google หมดอายุ — ออกจากระบบแล้วเข้าสู่ระบบด้วย Google ใหม่ จึงนำเข้าได้', needReauth: true }, { status: 401 });
    }
    // 403 = token ใช้ได้แต่ไม่มีสิทธิ์เข้าถึงชีตนี้
    if (msg.includes('Sheets API 403')) {
      return Response.json({ ok: false, reason: 'ไม่มีสิทธิ์เข้าถึงชีตนี้ — ตรวจว่าแชร์ชีตให้บัญชี Google ที่ล็อกอินอยู่' }, { status: 403 });
    }
    return Response.json({ ok: false, reason: 'อ่านชีตไม่สำเร็จ — ตรวจลิงก์/สิทธิ์เข้าถึงชีต' }, { status: 502 });
  }
  if (values.length < 2) return Response.json({ ok: false, reason: 'ชีตว่างหรือไม่มีข้อมูล' }, { status: 422 });

  const result = importSheetValues(values); // สแกนหาแถวหัวคอลัมน์จริง (ข้ามแถว title/แบนเนอร์)
  if (!result.headerOk) {
    console.error('[import/sheet] header not found · 5 แถวแรก:', JSON.stringify(values.slice(0, 5)));
    const firstFilled = (values.find((r) => r.some(Boolean)) ?? []).filter(Boolean).join(', ');
    return Response.json({
      ok: false,
      reason: `${result.errors[0]?.message ?? 'หัวตารางไม่ตรงรูปแบบ'} · หัวที่เจอ: ${firstFilled || '(ว่าง)'}`,
      tabs, gid: usedGid, // ให้ผู้ใช้เลือกแท็บอื่นได้ (เผื่อเลือกผิดแท็บ)
      ...result,
    }, { status: 422 });
  }

  // พรีวิว — แยกว่าจะ "เพิ่มใหม่" กี่รายการ / "อัปเดต" (ชื่อซ้ำกับพอร์ตที่ถืออยู่) กี่รายการ ก่อนยืนยัน
  if (!body.commit) {
    const pkey = await resolveUserKey(session);
    const have = new Set(((pkey && supabaseConfigured() ? await listHoldings(pkey) : null) ?? []).map((h) => h.name.trim().toLowerCase()));
    const seen = new Set<string>();
    let newCount = 0, updateCount = 0;
    for (const d of result.imported) {
      const key = d.name.trim().toLowerCase();
      if (seen.has(key)) continue; // ชื่อซ้ำในชีต นับครั้งเดียว
      seen.add(key);
      if (have.has(key)) updateCount++; else newCount++;
    }
    return Response.json({
      ok: true, preview: true, count: result.imported.length, newCount, updateCount,
      tabs, gid: usedGid, // รายชื่อแท็บ + แท็บที่ใช้ (ให้ผู้ใช้สลับแท็บแล้ว preview ใหม่ได้)
      errorCount: result.errors.length, errors: result.errors.slice(0, 20),
      sample: result.imported.slice(0, 6).map((d) => ({ name: d.name, type: d.type, quantity: d.quantity })),
    });
  }

  // บันทึกจริง — idempotent: ชื่อซ้ำกับที่ถืออยู่แล้ว → อัปเดต (ไม่สร้างซ้ำ) · ชื่อซ้ำในชีตเดียวกัน → ข้าม
  const userKey = await resolveUserKey(session);
  if (!userKey || !supabaseConfigured()) return Response.json({ ok: false, reason: 'ยังไม่เชื่อมฐานข้อมูล (Supabase)' }, { status: 503 });
  const existing = (await listHoldings(userKey)) ?? [];
  const idByName = new Map(existing.filter((h) => h.id).map((h) => [h.name.trim().toLowerCase(), h.id as string]));
  const seen = new Set<string>();
  let inserted = 0, updated = 0;
  const errors = [...result.errors];
  for (const d of result.imported) {
    const key = d.name.trim().toLowerCase();
    if (seen.has(key)) { errors.push({ row: 0, message: `ข้าม "${d.name}" — ชื่อซ้ำในชีต` }); continue; }
    seen.add(key);
    try {
      const asset = draftToDisplayAsset(d);
      const existingId = idByName.get(key);
      if (existingId) {
        // อัปเดตค่าจากชีตทับแถวเดิม (ชื่อ/จำนวน/ต้นทุน/ราคา/โน้ต/ticker) — ไม่สร้างแถวซ้ำ
        await updateHolding(userKey, existingId, {
          name: asset.name, brokerChannel: asset.brokerChannel, quantity: asset.quantity,
          costPrice: asset.costPrice, currentPrice: asset.marketPrice, note: asset.note, symbol: asset.symbol,
        });
        updated++;
      } else {
        await insertHolding(userKey, { ...asset, source: 'import' });
        inserted++;
      }
    } catch (e) {
      console.error('[import/sheet] save error:', String(e));
      errors.push({ row: 0, message: `บันทึก "${d.name}" ไม่สำเร็จ` });
    }
  }
  return Response.json({ ok: true, inserted, updated, errorCount: errors.length, errors: errors.slice(0, 20) });
}
