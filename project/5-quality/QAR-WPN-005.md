# รายงานการประกันคุณภาพ — WealthPlanner · รอบ CR-016/017/018

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | QAR-WPN-005 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-28 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-016/017/018 · RVW-WPN-004 · REQ-WPN-001 · DSN-WPN-001 |
| ผู้ตรวจ | quality-assurance (บทบาท, solo) |

---

## 1. ขอบเขตและสเปก
**Verdict:** PASS WITH ADVISORIES
**Scope:** rebalance พอร์ตจริง+ticker (016) · /terms (017) · LINE OA ผู้ช่วย (018)
**วิธี:** static review + tsc + unit tests + ทดสอบ LINE/push จริง (ยังไม่รัน axe/Playwright — gap เดิม)

## 2. Functional [ADVISORIES]
- ✅ rebalance อ่านพอร์ตจริง · ticker ดึงราคาสด (เว็บ) · /terms 200 (disclaimer ไม่ใช่คำแนะนำ/as-is/ข้อจำกัดความรับผิด)
- ✅ LINE: "สรุปพอร์ต" → การ์ด Flex (ทดสอบจริง) · เชื่อมบัญชี OA ทำงาน (U9ba…→line:U799…, found=1) · แจ้งเตือน 3 type push สำเร็จ (monthly/rebalance/risk)
- [MAJOR] LINE สรุป/push ใช้ราคาที่เก็บ ไม่สด → P&L ต่างจากเว็บสำหรับสินทรัพย์ที่มี ticker → backlog
- [MINOR] สลิป (SlipReview) ยังไม่มีช่อง ticker (เพิ่มผ่าน /add หรือ /assets) · แจ้งเตือนเป็นปฏิทินตายตัว (ยังไม่ครบรอบรายคน)

## 3. Visual & Design System [PASS]
- ✅ /terms + /line/link ใช้ token/`.card`/`.icon-btn` เดิม · rich menu 3 ช่อง compact (เรนเดอร์ตรวจแล้ว) · การ์ด Flex พื้นดำ brand (เรนเดอร์จริงใน LINE)

## 4. Accessibility (WCAG 2.2 AA) [ADVISORIES]
- ✅ /terms/line-link: ปุ่มย้อนกลับ/ปุ่มหลัก มี label · โครงสร้างหัวข้อชัด
- [MINOR] modal "ยังไม่บันทึก" (risk form) ยังไม่ focus-trap/Esc (ยกจาก QAR-004) · กราฟยังไม่มีทางเลือกข้อความต่อจุด
- หมายเหตุ: การ์ด Flex ใน LINE อยู่นอกขอบเขต WCAG เว็บ (เรนเดอร์โดย LINE client)

## 5. Gaps
- ยังไม่รัน axe-core + Playwright · `browsers` ใน project.yml = TBD (gap เดิม)

## 6. สรุป
ไม่มี BLOCKER · 1 MAJOR (LINE stored-price) + MINOR เป็น advisory/backlog → **PASS WITH ADVISORIES** · ปล่อยต่อได้ (REL)

## 7. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-28 | ทั้งหมด | QA CR-016/017/018 · PASS WITH ADVISORIES · 0 BLOCKER · 1 MAJOR (LINE ราคาไม่สด) + MINOR | quality-assurance | เจ้าของโครงการ (solo) |
