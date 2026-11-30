// LINE Messaging API webhook (F009, CR-WPN-002)
// ตรวจ x-line-signature (AC-E02) → รูป: ดาวน์โหลด → เก็บ staging (R2/KV) → reply ลิงก์ claim (AC-01)
//                                 ไม่ใช่รูป: reply ว่ารองรับเฉพาะสลิป (AC-E01)
// ต้องมี LINE_CHANNEL_SECRET (ตรวจลายเซ็น) + LINE_CHANNEL_ACCESS_TOKEN (download/reply)
// + binding KV/R2 (staging) — ขาดอย่างใดอย่างหนึ่ง = ตอบตรงไปตรงมา ไม่แกล้งสำเร็จ
import { verifyLineSignature, isSupportedSlipMessage } from '@/lib/slip.ts';
import { getVar } from '@/lib/cfEnv.ts';
import { stageSlip, stagingConfigured } from '@/lib/slipStore.ts';
import { downloadLineContent, replyLineText, replyLineButtons, replyLineFlex } from '@/lib/lineApi.ts';
import { signClaim } from '@/lib/claim.ts';
import { listHoldings, getPrefs } from '@/lib/supabase.ts';
import { applyLivePrices } from '@/lib/portfolioData.ts';
import { targetsForRisk } from '@/lib/portfolio.ts';
import { buildPortfolioFlex, buildPortfolioSummaryText, isSummaryRequest } from '@/lib/lineSummary.ts';
import { getOaLink } from '@/lib/oaLink.ts';
import { botConfigured, askPortfolioBot, checkBotRate, getBotMemory, appendBotMemory } from '@/lib/lineBot.ts';

export const runtime = 'edge';

type LineEvent = {
  type: string;
  replyToken?: string;
  message?: { type: string; id: string; text?: string };
  source?: { userId?: string };
};

export function GET() {
  return Response.json({
    ok: true,
    service: 'line-webhook',
    configured: !!getVar('LINE_CHANNEL_SECRET'),
    staging: stagingConfigured(),
    canReply: !!getVar('LINE_CHANNEL_ACCESS_TOKEN'),
  });
}

export async function POST(req: Request): Promise<Response> {
  const secret = getVar('LINE_CHANNEL_SECRET') ?? '';
  const raw = await req.text();
  const signature = req.headers.get('x-line-signature');

  if (!secret) {
    return Response.json({ ok: false, reason: 'LINE Messaging channel ยังไม่ถูกตั้งค่า (Class B)' }, { status: 503 });
  }
  if (!(await verifyLineSignature(secret, raw, signature))) {
    return new Response('invalid signature', { status: 401 }); // AC-E02
  }

  let payload: { events?: LineEvent[] };
  try {
    payload = JSON.parse(raw) as { events?: LineEvent[] };
  } catch {
    return new Response('bad request', { status: 400 });
  }

  const token = getVar('LINE_CHANNEL_ACCESS_TOKEN');
  // ลิงก์ claim ใช้ฐาน AUTH_URL เพื่อให้ login ทำงานเมื่อเปิดบนเว็บ (webhook ถูกเรียกผ่านโดเมนสาธารณะ)
  const base = process.env.AUTH_URL ?? new URL(req.url).origin;

  for (const event of payload.events ?? []) {
    try {
      if (isSupportedSlipMessage(event)) {
        const userId = event.source?.userId;
        const messageId = event.message!.id;
        if (!token || !userId) continue; // ไม่มี token/userId → ข้าม

        const { bytes, mediaType } = await downloadLineContent(token, messageId);
        const id = await stageSlip({ lineUserId: userId, messageId, bytes, mediaType });
        if (event.replyToken) {
          const claim = id ? await signClaim({ u: userId, id }) : null;
          if (claim) {
            // จังหวะ 1 — ตอบทันที: "ได้รับสลิป" + ปุ่มบันทึก/ดูพอร์ต (สรุปยอดจริงไป push จังหวะ 2 ตอนยืนยัน)
            await replyLineButtons(token, event.replyToken,
              'ได้รับสลิปแล้ว ✅ (ยังไม่บันทึกอัตโนมัติ)\nแตะ "บันทึกสลิป" → ตรวจยอด + กรอกชื่อ/จำนวนหน่วย → กดยืนยัน เพื่อเพิ่มเข้าพอร์ต', [
                { label: '📝 บันทึกสลิป', uri: `${base}/slips?claim=${claim}` },
                { label: '📊 ดูพอร์ต', uri: `${base}/` },
              ]);
          } else {
            await replyLineText(token, event.replyToken,
              'รับสลิปแล้ว แต่ระบบจัดเก็บยังไม่พร้อม (staging) โปรดลองใหม่ภายหลัง');
          }
        }
      } else if (event.type === 'message' && event.message?.type === 'text' && token && event.replyToken) {
        // ข้อความ: "สรุปพอร์ต" → ดึงพอร์ตจริงของผู้ใช้ แล้ว reply สรุป (Batch 5.1)
        const text = event.message.text ?? '';
        const userId = event.source?.userId;
        if (isSummaryRequest(text) && userId) {
          // messaging userId ≠ login userId → resolve ผ่าน oaLink (เชื่อมครั้งเดียว · Batch 5.1b)
          const linked = await getOaLink(userId);
          const key = linked ?? `line:${userId}`;
          const raw = await listHoldings(key);
          if (raw && raw.length > 0) {
            // เติมราคาสด (ให้ P&L ตรงกับเว็บ · CR-WPN-016) + สรุป Flex + ข้อสังเกต (Batch 5.3/5.4)
            const { assets } = await applyLivePrices(raw);
            const prefs = await getPrefs(key);
            const targets = prefs?.targets ?? Object.fromEntries(targetsForRisk(prefs?.risk?.level).map((t) => [t.category, t.percent]));
            try {
              const flex = buildPortfolioFlex(assets, targets, base);
              await replyLineFlex(token, event.replyToken, flex.altText, flex.contents);
            } catch (e) {
              console.error('[line] flex fallback:', String(e)); // flex พลาด → text ธรรมดา (replyToken ยังใช้ได้)
              await replyLineText(token, event.replyToken, buildPortfolioSummaryText(assets));
            }
          } else if (!linked) {
            // ยังไม่เชื่อมบัญชี → ส่งลิงก์เชื่อม (เซ็น messaging userId กันผูกมั่ว)
            const t = await signClaim({ u: userId, id: 'oalink' });
            await replyLineButtons(token, event.replyToken,
              'เชื่อมบัญชีก่อนเพื่อให้ดูพอร์ตของคุณใน LINE ได้ (ทำครั้งเดียว) 🔗', [
                { label: '🔗 เชื่อมบัญชี', uri: `${base}/line/link?t=${t}` },
              ]);
          } else {
            await replyLineButtons(token, event.replyToken,
              'ยังไม่มีรายการในพอร์ตของคุณ 📭\nเพิ่มสินทรัพย์ในแอปก่อน', [
                { label: '➕ เพิ่มสินทรัพย์', uri: `${base}/add` },
                { label: '📊 เปิดแอป', uri: `${base}/` },
              ]);
          }
        } else if (userId && botConfigured()) {
          // ข้อความอิสระ → บอทคุยด้วย Claude จากพอร์ตจริง (Batch 5.6) · ไม่มี key = ข้าม
          const linked = await getOaLink(userId);
          const botKey = linked ?? `line:${userId}`;
          const rate = await checkBotRate(botKey); // จำกัดต่อวัน กันค่าใช้จ่ายพุ่ง (CR-WPN-023 2.3)
          if (!rate.allowed) {
            await replyLineText(token, event.replyToken, 'วันนี้ถามบอทครบจำนวนแล้ว 🙏 ลองใหม่พรุ่งนี้ หรือพิมพ์ "สรุปพอร์ต" เพื่อดูพอร์ตได้ตลอด');
          } else {
            const raw = await listHoldings(botKey);
            const ctx = raw && raw.length > 0
              ? buildPortfolioSummaryText((await applyLivePrices(raw)).assets)
              : 'ผู้ใช้ยังไม่มีรายการในพอร์ต';
            const history = await getBotMemory(botKey); // จำบทสนทนา ~3 รอบล่าสุด
            const answer = await askPortfolioBot(text, ctx, history);
            await replyLineText(token, event.replyToken, answer
              ? answer + '\n\n* ข้อมูลเชิงการศึกษา ไม่ใช่คำแนะนำการลงทุน'
              : 'ตอบไม่ได้ตอนนี้ ลองใหม่อีกครั้ง 🙏 (หรือพิมพ์ "สรุปพอร์ต")');
            if (answer) await appendBotMemory(botKey, text, answer);
          }
        } else {
          await replyLineText(token, event.replyToken,
            'พิมพ์ "สรุปพอร์ต" เพื่อดูสรุปพอร์ตของคุณ 📊\nหรือส่งรูปสลิปเพื่อบันทึกรายการ 📸');
        }
      } else if (event.type === 'message' && token && event.replyToken) {
        await replyLineText(token, event.replyToken, 'พิมพ์ "สรุปพอร์ต" เพื่อดูพอร์ต 📊 หรือส่งรูปสลิปเพื่อบันทึกรายการ 📸');
      }
    } catch (e) {
      // ไม่ throw — ตอบ 200 ให้ LINE เสมอ กัน retry รัว
      console.error('[line-webhook] error:', String(e));
    }
  }

  return new Response('ok', { status: 200 }); // LINE ต้องได้ 200 เร็ว
}
