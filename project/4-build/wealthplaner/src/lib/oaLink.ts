// เชื่อม LINE OA (Messaging API userId) → portfolio key (CR-WPN-018 · Batch 5.1b)
// LINE ให้ userId ต่างกันระหว่าง LINE Login channel กับ Messaging API channel (ผูกกับ provider)
// → ต้อง map messaging userId เข้ากับ key พอร์ตจริง (line:<loginId> / google:<email>) ครั้งเดียว · เก็บใน KV
import { kv } from './cfEnv.ts';

const oaKey = (messagingUserId: string) => `oa:${messagingUserId}`;

/** บันทึก mapping: messaging userId → portfolio key (เรียกตอนผู้ใช้เชื่อมบัญชีบนเว็บ) */
export async function saveOaLink(messagingUserId: string, portfolioKey: string): Promise<boolean> {
  const k = kv();
  if (!k) return false;
  await k.put(oaKey(messagingUserId), portfolioKey);
  return true;
}

/** คืน portfolio key ของ messaging userId ถ้าเคยเชื่อมไว้ · ไม่งั้น null */
export async function getOaLink(messagingUserId: string): Promise<string | null> {
  const k = kv();
  if (!k) return null;
  return (await k.get(oaKey(messagingUserId))) ?? null;
}

/** คืนรายการที่เชื่อมไว้ทั้งหมด { messagingUserId, portfolioKey } (ใช้ตอน push แจ้งเตือน · Batch 5.5) */
export async function listOaLinks(): Promise<{ messagingUserId: string; portfolioKey: string }[]> {
  const k = kv();
  if (!k) return [];
  const out: { messagingUserId: string; portfolioKey: string }[] = [];
  let cursor: string | undefined;
  do {
    const res = await k.list({ prefix: 'oa:', cursor });
    for (const key of res.keys) {
      const portfolioKey = await k.get(key.name);
      if (portfolioKey) out.push({ messagingUserId: key.name.slice(3), portfolioKey });
    }
    cursor = res.list_complete ? undefined : res.cursor;
  } while (cursor);
  return out;
}
