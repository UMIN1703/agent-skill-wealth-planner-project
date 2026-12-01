import Link from 'next/link';
import { ShieldCheck, ChevronRight, Plus, ArrowDownToLine } from 'lucide-react';
import { summarizePortfolio, taxDeductionSummary, categoryAllocation, targetsForRisk, categoryRiskRank, buildGrowthSeries, type GrowthSeries } from '@/lib/portfolio.ts';
import AllocationTabs, { type AllocRow } from '@/components/AllocationTabs.tsx';
import RiskStat from '@/components/RiskStat.tsx';
import PortfolioHero from '@/components/PortfolioHero.tsx';
import GrowthChart from '@/components/GrowthChart.tsx';
import Amount from '@/components/Amount.tsx';
import { loadAssets } from '@/lib/portfolioData.ts';
import { listSnapshots, recordSnapshot, getPrefs } from '@/lib/supabase.ts';
import { waitUntil } from '@/lib/cfEnv.ts';
import { compact } from '@/lib/format.ts';

export const runtime = 'edge';
export const dynamic = 'force-dynamic'; // ข้อมูลเฉพาะผู้ใช้ — เรนเดอร์สดทุกครั้ง

// หน้า Portfolio (F002) — restyle · ยอดจริงจาก Supabase (CR-WPN-006) · ยังไม่ตั้งค่า → เดโม
export default async function PortfolioPage() {
  const { assets, isDemo, userKey, usdThb } = await loadAssets();

  // ล็อกอินแล้วแต่ยังไม่มีสินทรัพย์ → หน้าว่าง + ชวนเริ่ม (ไม่โชว์เดโมที่ดูเหมือนของจริง)
  if (userKey && !isDemo && assets.length === 0) {
    return (
      <main className="app">
        <div className="topbar"><h1>พอร์ตรวมทุกโบรก</h1></div>
        <section className="card" style={{ textAlign: 'center', padding: '34px 18px' }}>
          <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>ยังไม่มีสินทรัพย์ในพอร์ต</p>
          <p className="note-muted" style={{ margin: '0 0 18px' }}>เริ่มต้นด้วยการเพิ่มสินทรัพย์เอง หรือนำเข้าจาก Google Sheet</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/add" className="btn-primary" style={{ width: 'auto', padding: '10px 18px', display: 'inline-flex', gap: 6 }}><Plus size={16} /> เพิ่มสินทรัพย์</Link>
            <Link href="/import" className="btn-ghost" style={{ width: 'auto', padding: '10px 18px', display: 'inline-flex', gap: 6 }}><ArrowDownToLine size={16} /> นำเข้าจากชีต</Link>
          </div>
        </section>
      </main>
    );
  }

  const s = summarizePortfolio(assets);
  const cost = s.totalTHB - s.totalIncomeTHB;
  const incomePct = cost > 0 ? (s.totalIncomeTHB / cost) * 100 : 0;
  const up = s.totalIncomeTHB >= 0;

  // กราฟการเติบโต (CR-WPN-011): บันทึก snapshot ของวันนี้ (ของจริงเท่านั้น) แล้วอ่านประวัติมาวาด
  // ข้อ 8: สร้าง series ต่อปี (ช่วงปีที่มีข้อมูล ≤ 6 ปีล่าสุด) ให้สลับปีได้
  const nowYear = new Date().getFullYear();
  let growthYears: GrowthSeries[] | null = null;
  if (!s.isEmpty) {
    if (!isDemo && userKey) waitUntil(recordSnapshot(userKey, cost, s.totalTHB)); // เบื้องหลัง (ไม่บล็อกหน้า · best-effort)
    const snaps = !isDemo && userKey ? await listSnapshots(userKey) : [];
    const yrs = [
      ...assets.map((a) => (a.createdAt ? new Date(a.createdAt).getFullYear() : nowYear)),
      ...snaps.map((sn) => Number(sn.asOf.slice(0, 4))),
      nowYear,
    ].filter((y) => Number.isFinite(y));
    const minY = Math.max(Math.min(...yrs), nowYear - 5);
    const years: number[] = [];
    for (let y = minY; y <= nowYear; y++) years.push(y);
    growthYears = years.map((y) => buildGrowthSeries(assets, snaps, y, cost, s.totalTHB));
  }

  const taxRows = taxDeductionSummary(assets);

  // prefs (ความเสี่ยง + เป้าหมาย) ของผู้ใช้ — sync ข้ามเครื่อง (CR-WPN-012)
  const prefs = userKey ? await getPrefs(userKey) : null;

  // สัดส่วนตามหมวด (ปัจจุบัน) + เป้าหมาย → รวมเป็นแถวให้ AllocationTabs
  // เป้าหมาย: ค่าที่ผู้ใช้ตั้งเอง (prefs.targets) > โมเดลตามระดับความเสี่ยง > โมเดลกลาง
  const catAlloc = categoryAllocation(assets);
  const savedTargets = prefs?.targets ?? null;
  const baseTargets = targetsForRisk(prefs?.risk?.level); // ตามความเสี่ยง (fallback = โมเดลกลาง)
  const tgt = new Map(
    savedTargets ? Object.entries(savedTargets) : baseTargets.map((t) => [t.category, t.percent] as [string, number]),
  );
  const targetNames = savedTargets ? Object.keys(savedTargets) : baseTargets.map((t) => t.category);
  const names = [...new Set([...catAlloc.map((a) => a.type), ...targetNames])];
  const allocRows: AllocRow[] = names
    .map((name) => {
      const a = catAlloc.find((x) => x.type === name);
      return { name, curPct: a?.percent ?? 0, curValueTHB: a?.valueTHB ?? 0, tgtPct: tgt.get(name) ?? 0 };
    })
    .sort((x, y) => categoryRiskRank(x.name) - categoryRiskRank(y.name)); // เรียงตามความเสี่ยงน้อย→มาก

  return (
    <main className="app">
      <div className="topbar">
        <h1>พอร์ตรวมทุกโบรก</h1>
      </div>

      <PortfolioHero totalTHB={s.totalTHB} incomeTHB={s.totalIncomeTHB} incomePct={incomePct} />

      <div className="pf-stats">
        <div className="pf-stat"><span className="t">ต้นทุนรวม</span><span className="p num">฿<Amount>{compact(cost)}</Amount></span></div>
        <div className="pf-stat"><span className="t">Total P&amp;L</span><span className={'p num ' + (up ? 'g' : 'l')}>{up ? '+' : '−'}฿<Amount>{compact(Math.abs(s.totalIncomeTHB))}</Amount></span></div>
        <RiskStat initial={prefs?.risk ? { level: prefs.risk.level, short: prefs.risk.short } : null} />
      </div>

      {!isDemo && userKey && !prefs?.risk && (
        <Link href="/profile/risk" className="card" style={{
          display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit',
          borderColor: 'var(--brand)', background: 'var(--brand-tint)',
        }}>
          <span style={{
            width: 40, height: 40, borderRadius: 12, flexShrink: 0, display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center', background: 'var(--brand)', color: '#fff',
          }}>
            <ShieldCheck size={20} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontWeight: 700 }}>ประเมินความเสี่ยงของคุณ</span>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>ใช้เวลา 2 นาที — เพื่อรับสัดส่วนลงทุนที่เหมาะกับคุณ</span>
          </span>
          <ChevronRight size={18} style={{ opacity: 0.6, flexShrink: 0 }} />
        </Link>
      )}

      {usdThb && (
        <p className="note" style={{ textAlign: 'center', margin: '0 0 2px' }}>
          <span style={{ color: 'var(--accent-strong)' }}>●</span> ราคา/เรตอัปเดตอัตโนมัติ · USD/THB ≈ {usdThb.toFixed(2)}
        </p>
      )}

      {growthYears && <GrowthChart seriesByYear={growthYears} nowYear={nowYear} returnPct={incomePct} up={up} />}

      {!s.isEmpty && <AllocationTabs rows={allocRows} />}

      {taxRows.length > 0 && (
        <section className="card">
          <h2>สิทธิลดหย่อนภาษี (ต้นทุนที่ลงทุน)</h2>
          {taxRows.map((t) => (
            <div key={t.bucket} className="arow">
              <span className="nm">{t.bucket}</span>
              <span className="rt"><div className="price num">฿<Amount>{compact(t.costTHB)}</Amount></div></span>
            </div>
          ))}
        </section>
      )}

      {isDemo && <p className="note" style={{ textAlign: 'center' }}>ข้อมูลเดโม (ตัวอย่าง) — เพิ่มสินทรัพย์หรือนำเข้าชีตเพื่อดูพอร์ตจริงของคุณ</p>}
    </main>
  );
}
