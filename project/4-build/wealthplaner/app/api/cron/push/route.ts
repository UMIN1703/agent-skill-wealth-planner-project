// แจ้งเตือน push สรุปพอร์ตตามเวลา (Batch 5.5 · CR-WPN-018)
// Cloudflare Pages ไม่มี cron ในตัว → ให้ scheduler ภายนอก (GitHub Actions / cron-job.org) เรียก
//   GET/POST /api/cron/push?key=<CRON_SECRET>  (รายสัปดาห์/เดือน ตามที่ตั้ง)
// push การ์ดสรุป (Flex) ให้ผู้ใช้ทุกคนที่เชื่อม OA ไว้ · กัน abuse ด้วย CRON_SECRET
import { getVar } from '@/lib/cfEnv.ts';
import { listHoldings, getPrefs } from '@/lib/supabase.ts';
import { targetsForRisk } from '@/lib/portfolio.ts';
import { buildPortfolioFlex } from '@/lib/lineSummary.ts';
import { listOaLinks } from '@/lib/oaLink.ts';
import { pushLineFlex } from '@/lib/lineApi.ts';

export const runtime = 'edge';

async function handle(req: Request): Promise<Response> {
  const secret = getVar('CRON_SECRET');
  if (!secret) return Response.json({ ok: false, reason: 'ยังไม่ตั้ง CRON_SECRET' }, { status: 503 });
  const key = new URL(req.url).searchParams.get('key');
  if (key !== secret) return Response.json({ ok: false, reason: 'unauthorized' }, { status: 401 });

  const token = getVar('LINE_CHANNEL_ACCESS_TOKEN');
  if (!token) return Response.json({ ok: false, reason: 'ไม่มี LINE token' }, { status: 503 });

  const base = process.env.AUTH_URL ?? new URL(req.url).origin;
  const links = await listOaLinks();
  let pushed = 0, skipped = 0, failed = 0;

  for (const { messagingUserId, portfolioKey } of links) {
    try {
      const assets = await listHoldings(portfolioKey);
      if (!assets || assets.length === 0) { skipped++; continue; } // พอร์ตว่าง → ไม่กวน
      const prefs = await getPrefs(portfolioKey);
      const targets = prefs?.targets ?? Object.fromEntries(targetsForRisk(prefs?.risk?.level).map((t) => [t.category, t.percent]));
      const flex = buildPortfolioFlex(assets, targets, base);
      await pushLineFlex(token, messagingUserId, '📬 สรุปพอร์ตประจำงวด', flex.contents);
      pushed++;
    } catch (e) {
      failed++;
      console.error('[cron push]', messagingUserId, String(e));
    }
  }

  return Response.json({ ok: true, links: links.length, pushed, skipped, failed });
}

export const GET = handle;
export const POST = handle;
