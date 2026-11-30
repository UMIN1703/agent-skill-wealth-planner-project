# รายงานผลการประกันคุณภาพ — WealthPlanner · รอบ CR-022 (cash/เงินสำรอง currency + QA automation + icon)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | QAR-WPN-009 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-30 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-022 · RVW-WPN-008 |
| ผู้จัดทำ | quality-assurance (บทบาท, solo) |

---

## Quality Assurance — CR-WPN-022

**Verdict:** PASS WITH ADVISORIES
**Scope:** cash/emergency = จำนวนเงิน+สกุลเงิน (FX ราคากลาง) · preview เพิ่ม/อัปเดต · QA automation · icon คู่
**Spec source:** CR-WPN-022 · REQ-WPN-001 F001/F004/F005 · WCAG 2.2 AA

### Functional            [PASS]
- ✅ **verify สด:** Export→Google Sheet ได้ลิงก์ (หลัง prompt:consent) · แก้ไข/ลบ holding ทำงาน · ฟอร์มเงินสดเหลือ จำนวนเงิน+สกุลเงิน (เจ้าของยืนยัน "ได้แล้ว")
- ✅ cash/emergency: type=cash หรือ category=emergency → ฟอร์มสลับถูก (ซ่อนหน่วย/ticker/broker) · USD cash × เรตกลาง (33.93) ถูก · FX ราคากลาง smoke ผ่าน
- ✅ นำเข้า preview โชว์ "เพิ่มใหม่/อัปเดต" · idempotent คงเดิม
- ✅ QA automation: journey 7/7 (gated-API 401 × 5 + สะพานสลิป→/add) · unit 68/68 · e2e รวม 16/16

### Visual & Design System [PASS]
- ✅ icon คู่ ขึ้น/ลง (export↑/import↓) สม่ำเสมอ 3 จุด · ฟอร์มเงินสดใช้ Field/select เดิม ไม่มี hardcode
- ✅ หมายเหตุ "เงินสดไม่ต้องระบุหน่วย · FX ราคากลาง" ใช้ `.note-muted`

### Accessibility (WCAG 2.2 AA) [PASS]
- ✅ axe 9 หน้า 0 serious (ไม่ถดถอย) · /add + /assets ฟอร์มใหม่ใช้ label/select ที่เข้าถึงได้ · gated-API 401 (ไม่รั่วข้อมูล)

### Gaps
- live FX เฉพาะ USD (สกุลอื่นใช้เรตกลางตอนบันทึก · RVW-008 minor) · เคส 3 LINE text round-trip ยังไม่เทส (ต้อง LINE event จริง) · ฟอร์มเงินสด automate เต็ม path ไม่ได้ (ต้อง session) → verify สด + unit แทน

## สรุป
0 BLOCKER · minor จาก RVW-008 เป็น advisory/backlog · ฟีเจอร์ทำงานถูกต้อง (verify สด) → **PASS WITH ADVISORIES**

## Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-30 | ทั้งหมด | QA CR-022 · PASS WITH ADVISORIES · 0 BLOCKER · cash/emergency+FX ราคากลาง verify สด · unit 68/68, e2e 16/16 (axe 9/9 0 serious) · advisory = live FX เฉพาะ USD, เคส 3 ยังไม่เทส | quality-assurance | เจ้าของโครงการ (solo) |
