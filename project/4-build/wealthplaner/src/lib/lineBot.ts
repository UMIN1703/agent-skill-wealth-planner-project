// บอทคุยอิสระใน LINE ด้วย Claude API (Batch 5.6 · CR-WPN-019) — key-gated
// ไม่มี ANTHROPIC_API_KEY → คืน null (webhook fallback เป็นข้อความ help) · raw HTTP (edge-friendly)
import { getVar } from './cfEnv.ts';

const API = 'https://api.anthropic.com/v1/messages';

/** เปิดใช้บอทไหม (มี ANTHROPIC_API_KEY) */
export function botConfigured(): boolean {
  return !!getVar('ANTHROPIC_API_KEY');
}

const SYSTEM = [
  'คุณเป็นผู้ช่วยของแอปจัดการพอร์ตการลงทุนส่วนบุคคล "WealthPlanner" · ตอบเป็นภาษาไทย สั้น กระชับ เหมาะกับแชต LINE (ไม่เกิน ~5-6 บรรทัด)',
  'ให้ข้อมูล/อธิบายเชิงการศึกษาจาก "ข้อมูลพอร์ตของผู้ใช้เอง" ที่ให้มา ประกอบกับความรู้ทั่วไป',
  'คุณไม่ใช่ที่ปรึกษาการลงทุนที่มีใบอนุญาต — ห้ามชี้นำซื้อ/ขายหลักทรัพย์เฉพาะตัว ห้ามรับประกันผลตอบแทน',
  'ถ้าถูกถามให้แนะนำซื้อ/ขาย ให้ตอบเชิงหลักการทั่วไป + แนะนำให้ศึกษาเพิ่มหรือปรึกษาผู้แนะนำการลงทุนที่มีใบอนุญาต',
  'ถ้าไม่มีข้อมูลหรือไม่แน่ใจ ให้บอกตรง ๆ อย่าเดาตัวเลข',
].join('\n');

/** ถามบอทด้วยคำถามอิสระ + บริบทพอร์ตของผู้ใช้ · คืนคำตอบ หรือ null (ไม่มี key/ล้มเหลว) */
export async function askPortfolioBot(question: string, portfolioContext: string): Promise<string | null> {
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
        messages: [{ role: 'user', content: `ข้อมูลพอร์ตของฉัน:\n${portfolioContext}\n\nคำถาม: ${question}` }],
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
