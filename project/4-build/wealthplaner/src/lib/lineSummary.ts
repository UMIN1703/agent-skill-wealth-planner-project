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
