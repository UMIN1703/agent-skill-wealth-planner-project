# รายงานการประกันคุณภาพ — WealthPlanner · รอบ CR-019 + polish (C/D/F)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | QAR-WPN-006 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-019 · RVW-WPN-005 · CR-013/016/017 |
| ผู้ตรวจ | quality-assurance (บทบาท, solo) |

---

## 1. ขอบเขตและสเปก
**Verdict:** PASS WITH ADVISORIES
**Scope:** บอท LLM (019) · LINE ราคาสด/สลิป ticker/modal (C) · a11y axe (D) · brand sweep (F) · crypto disclaimer
**วิธี:** static + unit + **axe-core จริง (Playwright)** + ทดสอบ LINE/push จริง

## 2. Functional [ADVISORIES]
- ✅ LINE สรุป/push แสดงราคาสด (ตรงเว็บ) · สลิปมีช่อง ticker · crypto disclaimer แสดงใน /terms (callout) + /privacy (ย่อ)
- ✅ บอท key-gated — ไม่มี key = help เดิม (ไม่กระทบของเดิม) · ปลายทางมี disclaimer ทุกคำตอบ + system prompt กันคำแนะนำซื้อ/ขาย
- [MINOR] บอท **ยังไม่ได้ทดสอบ live** (ยังไม่ตั้ง ANTHROPIC_API_KEY) — ตรวจเฉพาะโครงสร้าง/โค้ด · ควรลองจริงหลังใส่ key
- [MINOR] ไม่มี rate-limit บอท (ค่าใช้จ่าย) · แจ้งเตือนยังปฏิทินตายตัว

## 3. Visual & Design System [PASS]
- ✅ callout ความเสี่ยงคริปโต (กรอบ loss) ใช้ token · ปุ่ม nav active อ่านได้ (--brand-light) · brand "WealthPlanner" ตรงกันทั้งแอป+เอกสาร

## 4. Accessibility (WCAG 2.2 AA) [PASS] ⭐
- ✅ **รัน axe-core จริง (Playwright) 9 หน้า — ผ่าน 0 serious/critical** (ปิด gap เดิมที่ QAR-003/004/005 ยังไม่ได้รัน) · แก้ 1 serious ที่เจอ (nav contrast)
- ✅ modal risk ปิดด้วย Esc + autofocus · กราฟมี aria-label แนวโน้ม + `<desc>` เคารพ privacy
- [MINOR] modal ยังไม่ full focus-trap · visual-regression + axe หน้า login-gated เลื่อน (env-fragile/OAuth)

## 5. Gaps
- บอทยังไม่ทดสอบจริง (รอ key) · หน้า login-gated ไม่ได้ axe (ใช้ component/token เดียวกับที่สแกนผ่าน)

## 6. สรุป
ไม่มี BLOCKER/MAJOR · **a11y ผ่านด้วย axe จริง** (ยกระดับจากรอบก่อน) · advisory = บอทรอ key/rate-limit, modal focus-trap → **PASS WITH ADVISORIES**

## 7. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | ทั้งหมด | QA CR-019 + C/D/F + disclaimer · PASS WITH ADVISORIES · 0 BLOCKER · a11y ผ่าน axe 9/9 (ปิด gap) · advisory = บอทรอ key/rate-limit, modal focus-trap | quality-assurance | เจ้าของโครงการ (solo) |
