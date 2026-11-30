// สถานะแจ้งเตือนรายบุคคล (CR-WPN-023 เฟส 2.2) — เก็บใน KV (ไม่ต้อง migration)
// เก็บ "วันที่ผู้ใช้ทำ" (ปรับพอร์ต/ประเมินเสี่ยง) + "วันที่เตือนล่าสุด" → cron เตือนเฉพาะคนที่ครบรอบจริง
// NB: ฟังก์ชัน pure (daysSince/rebalanceDue/riskDue) ไม่ import cfEnv เพื่อให้ unit test ได้ · KV ใช้ dynamic import
async function getKv() { return (await import('./cfEnv.ts')).kv(); }

export type ReminderState = {
  rebalancedAt?: string;        // YYYY-MM-DD วันที่ตั้ง/ปรับเป้าหมายล่าสุด
  riskAssessedAt?: string;      // วันที่ทำแบบประเมินล่าสุด
  remindedRebalanceAt?: string; // วันที่ push เตือน rebalance ล่าสุด (กันเตือนซ้ำถี่)
  remindedRiskAt?: string;      // วันที่ push เตือน risk ล่าสุด
};

const REBALANCE_DUE_DAYS = 182;   // ~6 เดือน
const RISK_DUE_DAYS = 365;        // 1 ปี
const REBALANCE_REMIND_GAP = 150; // เตือนซ้ำได้หลัง ~5 เดือน
const RISK_REMIND_GAP = 330;      // เตือนซ้ำได้หลัง ~11 เดือน

const keyOf = (userKey: string) => `remind:${userKey}`;

export function todayISO(): string { return new Date().toISOString().slice(0, 10); }

/** จำนวนวันจาก dateISO ถึงวันนี้ · ไม่มีค่า/พาร์สไม่ได้ → Infinity */
export function daysSince(dateISO?: string, now = todayISO()): number {
  if (!dateISO) return Infinity;
  const a = Date.parse(dateISO), b = Date.parse(now);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  return Math.floor((b - a) / 86_400_000);
}

export async function getReminderState(userKey: string): Promise<ReminderState> {
  const raw = await (await getKv())?.get(keyOf(userKey));
  if (!raw) return {};
  try { return JSON.parse(raw) as ReminderState; } catch { return {}; }
}

export async function patchReminderState(userKey: string, patch: ReminderState): Promise<void> {
  const k = await getKv();
  if (!k) return;
  const cur = await getReminderState(userKey);
  await k.put(keyOf(userKey), JSON.stringify({ ...cur, ...patch }));
}

/** ถึงรอบเตือน rebalance ไหม (ต้องเคยตั้งเป้าหมาย + ครบ ~6 เดือน + ไม่เพิ่งเตือน) */
export function rebalanceDue(st: ReminderState, now = todayISO()): boolean {
  return !!st.rebalancedAt && daysSince(st.rebalancedAt, now) >= REBALANCE_DUE_DAYS
    && daysSince(st.remindedRebalanceAt, now) >= REBALANCE_REMIND_GAP;
}

/** ถึงรอบเตือน risk ไหม (ต้องเคยประเมิน + ครบ 1 ปี + ไม่เพิ่งเตือน) */
export function riskDue(st: ReminderState, now = todayISO()): boolean {
  return !!st.riskAssessedAt && daysSince(st.riskAssessedAt, now) >= RISK_DUE_DAYS
    && daysSince(st.remindedRiskAt, now) >= RISK_REMIND_GAP;
}
