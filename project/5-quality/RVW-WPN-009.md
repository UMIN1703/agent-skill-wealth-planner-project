# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-023 (เฟส 1 polish/FX + เฟส 2 ฟีเจอร์)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-009 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-30 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-023 · CR-WPN-022 (ปิด minor) |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE WITH CHANGES
**Scope:** CR-66..72 — live FX ทุกสกุล · FX-outage guard · DRY · UX ฟอร์ม · เลือกแท็บชีต · เตือนรายบุคคล · เตรียมบอท · commits 2678e83→fb9dc3b (7)
**Intent source:** CR-WPN-023
**ยืนยัน:** tsc สะอาด · unit 71/71 (+reminders 3) · e2e 16/16

## 2. Correctness
- ✅ CR-66 `getFxRatesToThb`: 1 call (base=THB) → invert `1/perThb` ถูก (verify EUR 37.18/JPY 0.213) · partial response → fallback เรตที่เก็บ
- ✅ CR-67 reject เมื่อ fx null (THB=1 ผ่าน) → ไม่เก็บ fxToThb=1 ที่ทำ P&L หลอก
- ✅ CR-71 reminder: pure due (unit-tested 3) · backfill ผู้ใช้เดิม lazy-init · mark remindedX หลัง push · monthly ไม่แตะ
- ✅ CR-72 rate-limit KV รายวัน · memory สลับ user/assistant ลงท้าย assistant + ต่อ user ปัจจุบัน (ถูกตาม Anthropic) · TTL 6 ชม.
- ✅ CR-70 readSheetValues คืน tabs/usedGid · route ส่งกลับทั้ง preview+header-mismatch (กู้เคสเลือกผิดแท็บ)

## 3. Reuse / Clarity
- ✅ CR-68 DRY: `CURRENCIES` (asset.ts) + `COL_KW` (import.ts) จุดเดียว · reminders pure แยกจาก KV (dynamic import) ให้ unit test ได้
- ✅ `getUsdThb` delegate `getFxToThb('USD')` · UX หมวดขึ้นก่อน (CR-69) อ่านลำดับง่ายขึ้น

## 4. Maintainability
- [MINOR] CR-72 `checkBotRate` นับโควตา "ก่อน" เรียก Claude → ถ้า Claude ล้มเหลว โควตายังถูกหัก (กัน hammering · ยอมรับได้)
- [MINOR] CR-71 cadence ขึ้นกับ GitHub Actions (บน main) ยังเป็น 6mo/1yr → per-user ได้ผลเต็มเมื่อปรับ workflow เรียกรายเดือน (documented CR-023 §5)
- [MINOR] CR-72 memory เก็บคำถาม/คำตอบใน KV (server-side, keyed by userKey, TTL 6 ชม.) — ยอมรับได้ · ถ้าต้องการ privacy เข้มอาจ mask

## 5. สรุป
ไม่มี BLOCKER/MAJOR · minor = rate นับก่อนเรียก, cadence รอ workflow, memory ใน KV → **APPROVE WITH CHANGES** (เก็บเป็น backlog)

## 6. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-30 | ทั้งหมด | ทบทวน CR-023 (เฟส 1+2) · APPROVE WITH CHANGES · 0 BLOCKER/MAJOR · minor = rate นับก่อนเรียก Claude, reminder cadence รอ workflow บน main, memory ใน KV | code-reviewer | เจ้าของโครงการ (solo) |
