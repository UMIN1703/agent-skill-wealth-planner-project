// บอทคุยอิสระใน LINE ด้วย Claude API (Batch 5.6 · CR-WPN-019) — key-gated
// ไม่มี ANTHROPIC_API_KEY → คืน null (webhook fallback เป็นข้อความ help) · raw HTTP (edge-friendly)
import { getVar, kv } from './cfEnv.ts';

const API = 'https://api.anthropic.com/v1/messages';

/** เปิดใช้บอทไหม (มี ANTHROPIC_API_KEY) */
export function botConfigured(): boolean {
  return !!getVar('ANTHROPIC_API_KEY');
}

// ── rate-limit ต่อผู้ใช้ (กันค่าใช้จ่ายพุ่ง · CR-WPN-023 เฟส 2.3) — เก็บใน KV รายวัน ──
const RATE_PER_DAY = 30;

/** จำกัดจำนวนถามบอทต่อวัน · คืน allowed + เหลือกี่ครั้ง · ไม่มี KV (dev) → ไม่จำกัด */
export async function checkBotRate(userKey: string): Promise<{ allowed: boolean; remaining: number }> {
  const k = kv();
  if (!k) return { allowed: true, remaining: RATE_PER_DAY };
  const today = new Date().toISOString().slice(0, 10);
  let count = 0;
  const raw = await k.get(`botrate:${userKey}`);
  if (raw) { try { const d = JSON.parse(raw) as { day: string; count: number }; if (d.day === today) count = d.count; } catch { /* reset */ } }
  if (count >= RATE_PER_DAY) return { allowed: false, remaining: 0 };
  await k.put(`botrate:${userKey}`, JSON.stringify({ day: today, count: count + 1 }), { expirationTtl: 60 * 60 * 26 });
  return { allowed: true, remaining: RATE_PER_DAY - count - 1 };
}

// ── ความจำบทสนทนา (จำ ~3 รอบล่าสุด · ลืมหลัง 6 ชม.) ──
type Turn = { role: 'user' | 'assistant'; content: string };
const MEM_TURNS = 6;

export async function getBotMemory(userKey: string): Promise<Turn[]> {
  const raw = await kv()?.get(`botmem:${userKey}`);
  if (!raw) return [];
  try { return (JSON.parse(raw) as Turn[]).slice(-MEM_TURNS); } catch { return []; }
}

export async function appendBotMemory(userKey: string, question: string, answer: string): Promise<void> {
  const k = kv();
  if (!k) return;
  const cur = await getBotMemory(userKey);
  const next = [...cur, { role: 'user' as const, content: question }, { role: 'assistant' as const, content: answer }].slice(-MEM_TURNS);
  await k.put(`botmem:${userKey}`, JSON.stringify(next), { expirationTtl: 60 * 60 * 6 });
}

const SYSTEM = [
  'คุณเป็นผู้ช่วยของแอปจัดการพอร์ตการลงทุนส่วนบุคคล "WealthPlanner" · ตอบเป็นภาษาไทย สั้น กระชับ เหมาะกับแชต LINE (ไม่เกิน ~5-6 บรรทัด)',
  'ให้ข้อมูล/อธิบายเชิงการศึกษาจาก "ข้อมูลพอร์ตของผู้ใช้เอง" ที่ให้มา ประกอบกับความรู้ทั่วไป',
  'คุณไม่ใช่ที่ปรึกษาการลงทุนที่มีใบอนุญาต — ห้ามชี้นำซื้อ/ขายหลักทรัพย์เฉพาะตัว ห้ามรับประกันผลตอบแทน',
  'ถ้าถูกถามให้แนะนำซื้อ/ขาย ให้ตอบเชิงหลักการทั่วไป + แนะนำให้ศึกษาเพิ่มหรือปรึกษาผู้แนะนำการลงทุนที่มีใบอนุญาต',
  'ถ้าไม่มีข้อมูลหรือไม่แน่ใจ ให้บอกตรง ๆ อย่าเดาตัวเลข',
].join('\n');

/** ถามบอทด้วยคำถามอิสระ + บริบทพอร์ตของผู้ใช้ (+ ประวัติบทสนทนาถ้ามี) · คืนคำตอบ หรือ null */
export async function askPortfolioBot(question: string, portfolioContext: string, history: Turn[] = []): Promise<string | null> {
  const key = getVar('ANTHROPIC_API_KEY');
  if (!key) return null;
  const model = getVar('ANTHROPIC_MODEL') || 'claude-opus-4-8';
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model,
        max_tokens: 600,
        system: SYSTEM,
        // ประวัติสลับ user/assistant ลงท้ายด้วย assistant → ต่อด้วย user ปัจจุบัน (พร้อมบริบทพอร์ตสด)
        messages: [...history, { role: 'user', content: `ข้อมูลพอร์ตของฉัน:\n${portfolioContext}\n\nคำถาม: ${question}` }],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('').trim();
    return text || null;
  } catch {
    return null;
  }
}
