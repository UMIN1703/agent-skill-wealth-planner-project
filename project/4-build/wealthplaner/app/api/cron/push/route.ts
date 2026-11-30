// แจ้งเตือน push ตามรอบปฏิทิน (Batch 5.5 · CR-WPN-018 rev)
// Cloudflare Pages ไม่มี cron → scheduler ภายนอก (GitHub Actions) เรียกตามเวลา:
//   /api/cron/push?key=<CRON_SECRET>&type=monthly|rebalance|risk
//     monthly   (ทุกต้นเดือน)    → การ์ดสรุปพอร์ต + ชวนอัปเดตข้อมูล
//     rebalance (ทุก 6 เดือน)    → ชวนตรวจสัดส่วน/ปรับสมดุล
//     risk      (ทุก 1 ปี)       → ชวนทำแบบประเมินความเสี่ยงใหม่
import { getVar } from '@/lib/cfEnv.ts';
import { listHoldings, getPrefs } from '@/lib/supabase.ts';
import { applyLivePrices } from '@/lib/portfolioData.ts';
import { targetsForRisk } from '@/lib/portfolio.ts';
import { buildPortfolioFlex } from '@/lib/lineSummary.ts';
import { listOaLinks } from '@/lib/oaLink.ts';
import { pushLineFlex, pushLineButtons } from '@/lib/lineApi.ts';
import { getReminderState, patchReminderState, rebalanceDue, riskDue, todayISO } from '@/lib/reminders.ts';

export const runtime = 'edge';

type ReminderType = 'monthly' | 'rebalance' | 'risk';

async function handle(req: Request): Promise<Response> {
  const secret = getVar('CRON_SECRET');
  if (!secret) return Response.json({ ok: false, reason: 'ยังไม่ตั้ง CRON_SECRET' }, { status: 503 });
  const url = new URL(req.url);
  if (url.searchParams.get('key') !== secret) return Response.json({ ok: false, reason: 'unauthorized' }, { status: 401 });

  const token = getVar('LINE_CHANNEL_ACCESS_TOKEN');
  if (!token) return Response.json({ ok: false, reason: 'ไม่มี LINE token' }, { status: 503 });

  const raw = url.searchParams.get('type');
  const type: ReminderType = raw === 'rebalance' || raw === 'risk' ? raw : 'monthly';
  const base = process.env.AUTH_URL ?? url.origin;
  const links = await listOaLinks();
  let pushed = 0, skipped = 0, failed = 0;

  for (const { messagingUserId: uid, portfolioKey: key } of links) {
    try {
      if (type === 'risk') {
        // ครบรอบรายบุคคล: เตือนเฉพาะคนที่ประเมินมาแล้ว ≥1 ปี (ไม่กวนคนเพิ่งทำ)
        const st = await getReminderState(key);
        if (!st.riskAssessedAt) { // ผู้ใช้เดิมที่เคยประเมินก่อนมีฟีเจอร์ → เริ่มนับวันนี้
          const prefs = await getPrefs(key);
          if (prefs?.risk) await patchReminderState(key, { riskAssessedAt: todayISO() });
          skipped++; continue;
        }
        if (!riskDue(st)) { skipped++; continue; }
        await pushLineButtons(token, uid,
          '🛡️ ครบรอบ 1 ปีแล้ว — ทบทวนแบบประเมินความเสี่ยงของคุณ เพื่อให้สัดส่วนเป้าหมายยังเหมาะกับคุณ',
          [{ label: '🛡️ ทำแบบประเมิน', uri: `${base}/profile/risk` }]);
        await patchReminderState(key, { remindedRiskAt: todayISO() });
        pushed++;
        continue;
      }

      const raw = await listHoldings(key);
      if (!raw || raw.length === 0) { skipped++; continue; } // พอร์ตว่าง → ไม่กวน

      if (type === 'rebalance') {
        // ครบรอบรายบุคคล: เตือนเฉพาะคนที่ตั้งเป้าหมายมาแล้ว ≥6 เดือน
        const st = await getReminderState(key);
        if (!st.rebalancedAt) { // ผู้ใช้เดิมที่เคยตั้งเป้าก่อนมีฟีเจอร์ → เริ่มนับวันนี้
          const prefs = await getPrefs(key);
          if (prefs?.targets) await patchReminderState(key, { rebalancedAt: todayISO() });
          skipped++; continue;
        }
        if (!rebalanceDue(st)) { skipped++; continue; }
        await pushLineButtons(token, uid,
          '⚖️ ครบรอบ 6 เดือน — ถึงเวลาตรวจสัดส่วนพอร์ตและปรับสมดุล (rebalance)',
          [{ label: '⚖️ ปรับพอร์ต', uri: `${base}/rebalance` }, { label: '📊 ดูพอร์ต', uri: `${base}/` }]);
        await patchReminderState(key, { remindedRebalanceAt: todayISO() });
      } else { // monthly → การ์ดสรุป (ราคาสด) + ชวนอัปเดต (ทุกคน · ไม่เปลี่ยน)
        const { assets } = await applyLivePrices(raw);
        const prefs = await getPrefs(key);
        const targets = prefs?.targets ?? Object.fromEntries(targetsForRisk(prefs?.risk?.level).map((t) => [t.category, t.percent]));
        const flex = buildPortfolioFlex(assets, targets, base);
        await pushLineFlex(token, uid, '📅 สรุปพอร์ตต้นเดือน — อย่าลืมอัปเดตราคา/เพิ่มรายการ', flex.contents);
      }
      pushed++;
    } catch (e) {
      failed++;
      console.error('[cron push]', type, uid, String(e));
    }
  }

  return Response.json({ ok: true, type, links: links.length, pushed, skipped, failed });
}

export const GET = handle;
export const POST = handle;
