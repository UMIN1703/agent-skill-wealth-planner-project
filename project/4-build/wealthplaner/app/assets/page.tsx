// หน้าสินทรัพย์ (F001/F002) — รายการที่ถือปัจจุบัน แยกตามหมวด (เทียบแท็บ Assets ในชีต)
// ยอดจริงจาก Supabase (CR-WPN-006) ผ่าน loadAssets · ยังไม่ตั้งค่า → พอร์ตเดโม
import Link from 'next/link';
import { ArrowDownToLine, Plus } from 'lucide-react';
import { summarizePortfolio, marketValueTHB } from '@/lib/portfolio.ts';
import { ASSET_TYPE_LABELS, ASSET_CATEGORY_LABELS } from '@/lib/asset.ts';
import { computeIncomePercent } from '@/lib/finance.ts';
import AssetList, { type AssetRowData } from '@/components/AssetList.tsx';
import ExportSheetButton from '@/components/ExportSheetButton.tsx';
import { loadAssets } from '@/lib/portfolioData.ts';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export default async function AssetsPage() {
  const { assets, isDemo } = await loadAssets();
  const s = summarizePortfolio(assets);

  const rows: AssetRowData[] = assets.map((a) => ({
    id: a.id, name: a.name, broker: a.brokerChannel, group: a.category ?? a.type,
    quantity: a.quantity, costPrice: a.costPrice, currentPrice: a.marketPrice, note: a.note, symbol: a.symbol,
    valueTHB: marketValueTHB(a), pct: computeIncomePercent(a), stale: a.updatedMin > 15, priceLive: a.priceLive,
    isCashLike: a.type === ASSET_TYPE_LABELS.cash || a.category === ASSET_CATEGORY_LABELS.emergency, currency: a.currency,
  }));

  return (
    <main className="app">
      <div className="topbar">
        <h1>สินทรัพย์</h1>
        <span className="topbar-actions">
          <ExportSheetButton />
          <Link href="/import" className="icon-btn" aria-label="นำเข้าจากชีต"><ArrowDownToLine size={18} /></Link>
        </span>
      </div>

      {assets.length === 0 && !isDemo ? (
        <section className="card" style={{ textAlign: 'center', padding: '28px 18px' }}>
          <p className="empty" style={{ margin: '0 0 14px' }}>ยังไม่มีสินทรัพย์ในพอร์ต — เริ่มเพิ่มได้เลย</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/add" className="btn-primary" style={{ width: 'auto', padding: '9px 16px', display: 'inline-flex', gap: 6 }}><Plus size={16} /> เพิ่มสินทรัพย์</Link>
            <Link href="/import" className="btn-ghost" style={{ width: 'auto', padding: '9px 16px', display: 'inline-flex', gap: 6 }}><ArrowDownToLine size={16} /> นำเข้าจากชีต</Link>
          </div>
        </section>
      ) : (
        <AssetList rows={rows} totalTHB={s.totalTHB} />
      )}

      {isDemo && <p className="note" style={{ textAlign: 'center' }}>ข้อมูลเดโม (ตัวอย่าง) — เพิ่มสินทรัพย์หรือนำเข้าชีตเพื่อดูพอร์ตจริงของคุณ</p>}
    </main>
  );
}
