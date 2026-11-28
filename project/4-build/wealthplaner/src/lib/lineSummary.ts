// WealthPlanner — สร้างข้อความสรุปพอร์ตสำหรับตอบใน LINE (CR-WPN-018 · Batch 5.1)
// pure — reuse logic พอร์ต · เทสต์ได้
import { summarizePortfolio, categoryAllocation, type HeldAsset } from './portfolio.ts';
import { fmt } from './format.ts';

/** ข้อความสรุปพอร์ต (มูลค่า/ต้นทุน/กำไร-ขาดทุน + สัดส่วนตามหมวด) สำหรับ reply ใน LINE */
export function buildPortfolioSummaryText(assets: HeldAsset[]): string {
  const s = summarizePortfolio(assets);
  if (s.isEmpty) return 'ยังไม่มีรายการในพอร์ตของคุณ 📭\nเพิ่มสินทรัพย์ในแอปแล้วลองใหม่อีกครั้ง';

  const cost = s.totalTHB - s.totalIncomeTHB;
  const pctReturn = cost > 0 ? (s.totalIncomeTHB / cost) * 100 : 0;
  const up = s.totalIncomeTHB >= 0;
  const alloc = categoryAllocation(assets).slice(0, 7);
  const allocLines = alloc.map((a) => `• ${a.type} ${a.percent.toFixed(0)}%`).join('\n');

  return [
    '📊 สรุปพอร์ตของคุณ',
    '',
    `มูลค่ารวม  ฿${fmt(s.totalTHB)}`,
    `ต้นทุน      ฿${fmt(cost)}`,
    `${up ? '📈 กำไร' : '📉 ขาดทุน'}  ${up ? '+' : '−'}฿${fmt(Math.abs(s.totalIncomeTHB))} (${up ? '+' : '−'}${Math.abs(pctReturn).toFixed(1)}%)`,
    '',
    '🧩 สัดส่วนตามหมวด',
    allocLines,
  ].join('\n');
}

/** ข้อความนี้ถือเป็นคำขอ "สรุปพอร์ต" ไหม */
export function isSummaryRequest(text: string): boolean {
  return /สรุป|พอร์ต|portfolio|summary/i.test(text.trim());
}

// ── Flex card (Batch 5.4) — การ์ดสรุปพอร์ตพื้นดำ brand + แถบสัดส่วน + ข้อสังเกต ──
const CAT_COLOR: Record<string, string> = {
  'เงินสด': '#9CA3AF', 'เงินสำรองฉุกเฉิน': '#34D399', 'เกษียณ': '#4FD1C5', 'ทองคำ': '#C1FD42',
  'หุ้นไทย': '#7B72FF', 'หุ้นต่างประเทศ': '#60A5FA', 'คริปโต': '#FB923C',
};
const colorFor = (n: string) => CAT_COLOR[n] ?? '#8B7CF6';
const T = '#EDEAFA', MUTED = '#A79FC0';

type Flex = Record<string, unknown>;

/** การ์ด Flex สรุปพอร์ต (+ ข้อสังเกต) · คืน bubble + altText (ข้อความสำรองสำหรับ notification) */
export function buildPortfolioFlex(
  assets: (HeldAsset & { marketPrice: number | null })[],
  targets: Record<string, number>,
  appUrl: string,
): { contents: Flex; altText: string } {
  const s = summarizePortfolio(assets);
  const cost = s.totalTHB - s.totalIncomeTHB;
  const pctReturn = cost > 0 ? (s.totalIncomeTHB / cost) * 100 : 0;
  const up = s.totalIncomeTHB >= 0;
  const alloc = categoryAllocation(assets).slice(0, 7);

  const row = (label: string, value: string, color = T): Flex => ({
    type: 'box', layout: 'baseline', contents: [
      { type: 'text', text: label, size: 'sm', color: MUTED, flex: 0 },
      { type: 'text', text: value, size: 'sm', color, weight: 'bold', align: 'end' },
    ],
  });

  const allocRows: Flex[] = alloc.map((a) => ({
    type: 'box', layout: 'vertical', spacing: 'xs', margin: 'md', contents: [
      {
        type: 'box', layout: 'horizontal', contents: [
          { type: 'box', layout: 'vertical', width: '12px', height: '12px', cornerRadius: '3px', backgroundColor: colorFor(a.type), contents: [{ type: 'filler' }] },
          { type: 'text', text: a.type, size: 'sm', color: T, flex: 5, margin: 'sm', gravity: 'center' },
          { type: 'text', text: `${a.percent.toFixed(0)}%`, size: 'sm', color: MUTED, align: 'end', gravity: 'center' },
        ],
      },
      {
        type: 'box', layout: 'horizontal', height: '6px', cornerRadius: '3px', backgroundColor: '#2E2650', contents: [
          { type: 'box', layout: 'vertical', width: `${Math.max(Math.round(a.percent), 2)}%`, cornerRadius: '3px', backgroundColor: colorFor(a.type), contents: [{ type: 'filler' }] },
        ],
      },
    ],
  }));

  const insights = buildPortfolioInsights(assets, targets);
  const insightBlock: Flex[] = insights.length === 0 ? [] : [
    { type: 'separator', margin: 'lg', color: '#2E2650' },
    { type: 'text', text: '💡 ข้อสังเกต', size: 'xs', color: MUTED, margin: 'lg' },
    ...insights.map((l): Flex => ({ type: 'text', text: l, size: 'xs', color: T, wrap: true, margin: 'sm' })),
    { type: 'text', text: '* จากข้อมูลของคุณ ไม่ใช่คำแนะนำการลงทุน', size: 'xxs', color: MUTED, wrap: true, margin: 'sm' },
  ];

  const contents: Flex = {
    type: 'bubble',
    styles: { body: { backgroundColor: '#181330' }, footer: { backgroundColor: '#181330' } },
    body: {
      type: 'box', layout: 'vertical', spacing: 'sm', contents: [
        { type: 'text', text: '📊 สรุปพอร์ตของคุณ', size: 'sm', weight: 'bold', color: '#8B7CF6' },
        { type: 'text', text: `฿${fmt(s.totalTHB)}`, size: 'xxl', weight: 'bold', color: T },
        row(up ? '📈 กำไร' : '📉 ขาดทุน', `${up ? '+' : '−'}฿${fmt(Math.abs(s.totalIncomeTHB))} (${up ? '+' : '−'}${Math.abs(pctReturn).toFixed(1)}%)`, up ? '#3DDC84' : '#FF6B6B'),
        row('ต้นทุน', `฿${fmt(cost)}`),
        { type: 'separator', margin: 'lg', color: '#2E2650' },
        { type: 'text', text: '🧩 สัดส่วนตามหมวด', size: 'xs', color: MUTED, margin: 'md' },
        ...allocRows,
        ...insightBlock,
      ],
    },
    footer: {
      type: 'box', layout: 'vertical', contents: [
        { type: 'button', style: 'primary', color: '#564CF8', height: 'sm', action: { type: 'uri', label: 'เปิดแอป WealthPlanner', uri: `${appUrl}/` } },
      ],
    },
  };

  return { contents, altText: buildPortfolioSummaryText(assets) };
}

// ── ข้อสังเกต rule-based (Batch 5.3) — จากข้อมูลผู้ใช้เอง ไม่ใช่คำแนะนำการลงทุน ──
/** สร้างข้อสังเกต 0–3 บรรทัด: ส่วนต่างจากเป้า · กระจุกตัว · รายการไม่มีราคาสด */
export function buildPortfolioInsights(
  assets: (HeldAsset & { marketPrice: number | null })[],
  targets: Record<string, number>,
): string[] {
  const lines: string[] = [];
  const alloc = categoryAllocation(assets);

  // ส่วนต่างจากเป้า (|gap| ≥ 5%) — เอา 2 อันที่ห่างสุด
  const drifts = alloc
    .map((a) => ({ type: a.type, cur: a.percent, tgt: targets[a.type] ?? 0 }))
    .map((d) => ({ ...d, gap: d.cur - d.tgt }))
    .filter((d) => Math.abs(d.gap) >= 5)
    .sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
  for (const d of drifts.slice(0, 2)) {
    lines.push(`${d.gap > 0 ? '🔸' : '🔹'} ${d.type} ${d.gap > 0 ? 'เกินเป้า' : 'ต่ำกว่าเป้า'} ${Math.abs(d.gap).toFixed(0)}% (ตอนนี้ ${d.cur.toFixed(0)}% / เป้า ${d.tgt.toFixed(0)}%)`);
  }

  // รายการที่ยังไม่มีราคาตลาด → ชวนใส่ ticker
  const noPrice = assets.filter((a) => a.marketPrice == null).length;
  if (noPrice > 0) lines.push(`ℹ️ ${noPrice} รายการยังไม่มีราคาตลาด — ใส่ ticker ในแอปเพื่อดึงราคาสด`);

  return lines;
}
