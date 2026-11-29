# รายงานผลการประกันคุณภาพ — WealthPlanner · รอบ CR-020 (QA automation + drift fix + modal a11y)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | QAR-WPN-007 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-020 · RVW-WPN-006 · QAR-WPN-006 (ปิด advisory modal focus-trap) |
| ผู้จัดทำ | quality-assurance (บทบาท, solo) |

---

## Quality Assurance — CR-WPN-020

**Verdict:** PASS WITH ADVISORIES
**Scope:** journey QA suite · /rebalance 401 fix · SlipReview↔confirm drift · modal focus-trap (risk+export) · regression tests
**Spec source:** CR-WPN-020 · REQ-WPN-001 F006/F009 · WCAG 2.2 AA (project.yml quality.*)

### Functional            [PASS]
- ✅ ลูปสลิป LINE ยืนยัน **end-to-end บน prod จริง** (log สด): webhook 200 → claim link → R2 image → confirm 200 → Supabase holding row (NVDA, source=slip, timestamp ตรง)
- ✅ /rebalance: journey test ยืนยันไม่มี console error (401 หาย) ทั้งโหมดล็อกอิน/ไม่ล็อกอิน
- ✅ SlipReview: เว้น name/qty/assetType → client บล็อก + ข้อความชัด (ไม่ส่งไปโดน 422) · กรอกครบ → บันทึกเข้าพอร์ต · ตรงกับสัญญา `validateAssetDraft`
- ✅ journey suite 5/5: หน้าสาธารณะ 9 · gated redirect 6 · ลิงก์ภายใน 11 เสีย 0 · webhook health+ลายเซ็นปลอม 401 · nav/CTA
- ✅ unit 65/65 (รวม regression guard slip→portfolio 2 เคสใหม่)

### Visual & Design System [PASS]
- ✅ ดาวแดงบังคับ `.req` ใช้ `var(--loss)` (ไม่ hardcode) · label ชัดว่าช่องไหนบังคับ
- ✅ modal ทั้งสองหน้าตาคงเดิม (เพิ่มแต่พฤติกรรม keyboard/focus) · ข้อความสำเร็จ/เดโมแก้ถ้อยคำให้ตรงความจริง (Supabase ไม่ใช่ Sheet)

### Accessibility (WCAG 2.2 AA) [PASS]
- ✅ **ปิด advisory ค้าง 3 รอบ:** modal focus-trap ครบแล้วทั้ง RiskForm + ExportSheetButton — กัก Tab (2.1.2 No Keyboard Trap), คืน focus ตอนปิด (2.4.3 Focus Order), Esc ปิด, โฟกัสเริ่ม, RiskForm เพิ่ม aria-labelledby/describedby (4.1.2)
- ✅ axe 9 หน้า 0 serious/critical (ไม่ถดถอยจากการเพิ่ม `.req`/modal)

### Gaps
- axe บนหน้า gated จริง (/slips, /profile/*) ยังทำอัตโนมัติไม่ได้ (ต้อง OAuth) — ใช้ component/token เดียวกับที่สแกนแล้ว · Playwright visual-regression เลื่อน (baseline เปราะ solo) — ทั้งคู่ documented CR-020 §5

## สรุป
0 BLOCKER · ไม่มี MAJOR ค้าง (advisory modal focus-trap ที่ค้างจาก QAR-004/005/006 **ปิดแล้ว**) · เหลือ gap เป็น backlog ที่ documented → **PASS WITH ADVISORIES**

## Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | ทั้งหมด | QA CR-020 · PASS WITH ADVISORIES · 0 BLOCKER · ปิด advisory modal focus-trap (QAR-004/005/006) · ลูปสลิป prod end-to-end ยืนยันจาก log สด · unit 65/65, e2e 14/14 (axe 9/9 0 serious + journey 5) · gap = axe gated pages/visual-regression (เลื่อน) | quality-assurance | เจ้าของโครงการ (solo) |
