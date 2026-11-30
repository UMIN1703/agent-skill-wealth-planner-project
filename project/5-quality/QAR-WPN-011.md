# รายงานผลการประกันคุณภาพ — WealthPlanner · รอบ CR-024 (ราคาหุ้นไทย SET)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | QAR-WPN-011 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-12-01 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-024 · RVW-WPN-010 |
| ผู้จัดทำ | quality-assurance (บทบาท, solo) |

---

## Quality Assurance — CR-WPN-024

**Verdict:** PASS WITH ADVISORIES
**Scope:** ราคาหุ้นไทย (SET) สดผ่าน Yahoo `.BK` + README
**Spec source:** CR-WPN-024 · REQ-WPN-001 F003/F004 · WCAG 2.2 AA

### Functional            [PASS]
- ✅ `getThaiStockQuotes` คืนราคาบาทถูกต้อง (verify สด: PTT.BK 38.3 / KBANK.BK 253 / CPALL.BK 51.25 · currency=THB)
- ✅ applyLivePrices: หุ้นไทย → marketPrice + valueFx=1 + priceLive (badge "● สด") · ชื่อ ticker latin resolve ได้ (ไม่ต้องกรอก symbol)
- ✅ graceful fallback: ดึงไม่ได้ → ราคาที่กรอก (ไม่พัง · ไม่ทำ P&L หลอก)
- ✅ unit 71/71 (price fn พึ่ง network → verify ด้วย probe) · tsc สะอาด

### Visual & Design System [PASS]
- ✅ ใช้ flag `priceLive` + badge "● สด" เดิม (เหมือน crypto/foreign) — ไม่มี UI ใหม่/hardcode

### Accessibility (WCAG 2.2 AA) [PASS]
- ✅ ไม่กระทบ a11y (เติมค่าในโครงเดิม) · axe 9 หน้า 0 serious คงเดิม

### Gaps
- **Yahoo ToS-gray + ไม่เป็นทางการ** (RVW-010 advisory) — operational risk · mitigated fallback/cache · เฝ้าดูว่ายังดึงได้ไหมเป็นระยะ · ราคาทองไทยยังไม่มีแหล่ง (คงกรอกมือ)

## สรุป
0 BLOCKER · advisory = Yahoo ToS/ความเสถียร (mitigated · เจ้าของรับ) → **PASS WITH ADVISORIES**

## Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-12-01 | ทั้งหมด | QA CR-024 (SET prices) · PASS WITH ADVISORIES · 0 BLOCKER · verify สด PTT/KBANK/CPALL · unit 71/71 · advisory = Yahoo ToS-gray (mitigated) + ทองไทยยังไม่มีแหล่ง | quality-assurance | เจ้าของโครงการ (solo) |
