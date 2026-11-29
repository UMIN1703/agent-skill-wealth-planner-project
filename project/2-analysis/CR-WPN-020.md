# Change request — WealthPlanner · QA automation (journey/consistency) + แก้ความไม่สอดคล้องที่เจอ + a11y modal focus-trap

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-020 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | QAR-WPN-004/005/006 (advisory: modal focus-trap, ยังไม่ครบ) · CR-WPN-010 (confirm เขียน Supabase only) · CR-WPN-016 (ticker) · REQ-WPN-001 F006/F009 |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-11-29 ("ทำ qa automate หา journey ที่ยังไม่สอดคล้อง") → เจอ 2 ความไม่สอดคล้องจริง → แก้ + ล็อกด้วยเทส |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-11-29 |

---

## 1. Why this is a request, not an edit

งานนี้ทั้งเพิ่มชุดทดสอบใหม่ (QA automation) **และ**แก้ไขพฤติกรรม/สัญญาของระบบที่พบว่าไม่สอดคล้อง (SlipReview UI vs confirm API) + ปิด advisory a11y ที่ค้างมา 3 รอบ gate → กระทบหลายฟีเจอร์ (F006/F009 + a11y ทั้งแอป) → ออกเป็นคำขอ ไม่ใช่แก้เงียบ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-51 | QA automation — ชุดทดสอบ journey/consistency (Playwright, รันกับ prod) | ทั้งระบบ | — |
| CR-52 | แก้ `/rebalance` 401 console error ตอนยังไม่ล็อกอิน | F006 | — |
| CR-53 | แก้ SlipReview UI ให้ตรงกับ confirm (Supabase-only) — บังคับ name+qty+assetType | F009 | — |
| CR-54 | a11y: focus-trap + Esc + คืน focus ให้ modal (risk + export) | ทั้งแอป (a11y) | — |
| CR-55 | เทส regression ล็อกสัญญา slip→portfolio + ล็อก journey | — | — |

ไม่มี Class B ในรอบนี้ (ไม่มี secret/migration ใหม่)

---

## 3. Requests

### CR-51 · QA automation (journey/consistency)
`e2e/journey.spec.ts` — 5 การตรวจกับ production: (ก) หน้าสาธารณะ 9 หน้า โหลด 200 + ไม่มีลิงก์ตาย `href="#"` + ไม่มี console error · (ข) 6 หน้า gated redirect ไป `/login` · (ค) ลิงก์ภายในทุกเส้น resolve (ไม่ 404/500) · (ง) ลูปสลิป LINE: `GET /api/line/webhook` ต้อง `configured+staging+canReply` + POST ไม่มี/ผิดลายเซ็น → 401 (AC-E02) · (จ) bottom nav + CTA + footer login ชี้ถูกหน้า · แยก npm script `test:e2e`/`test:a11y`/`test:journey`

### CR-52 · /rebalance 401 (เจอจาก CR-51)
`RebalanceForm` fetch `/api/prefs` ตอน mount แม้ยังไม่ล็อกอิน → 401 ขึ้น console (โหมดพอร์ตตัวอย่าง) · แก้: ส่ง `loggedIn` จาก server page → กั้น useEffect ด้วย `if(!loggedIn) return`

### CR-53 · SlipReview ↔ confirm drift (เจอจาก CR-51)
หลัง CR-WPN-010 `/api/slips/confirm` เขียน **Supabase holdings เท่านั้น** และ**บังคับ** name+type+quantity · แต่ SlipReview ยังเฟรมว่า "เว้นไว้ = บันทึกเฉพาะรายการ" (โมเดลเก่าที่เคยเขียน Sheet) → ผู้ใช้ที่เว้นช่องได้ 422 กลับ/คิดว่าไม่บันทึก · แก้: บังคับ name+qty+assetType ฝั่ง client (ตรวจก่อนยิง + ดาวแดง `.req`) · แก้คำสำเร็จ "ลงชีต"→"บันทึกเข้าพอร์ตแล้ว" + หมายเหตุเดโมเลิกอ้าง Google Drive/Sheets · การ์ดตอบกลับใน LINE ระบุ "ยังไม่บันทึกอัตโนมัติ · แตะ→กรอกชื่อ/จำนวน→ยืนยัน"

### CR-54 · a11y modal focus-trap (ปิด advisory QAR-004/005/006)
`RiskForm` (modal unsaved) + `ExportSheetButton` (modal เชื่อม Google): เดิมมี `aria-modal` แต่ Tab หลุดออกหลัง modal, ไม่คืน focus ตอนปิด · เพิ่ม: กัก Tab/Shift+Tab ในกล่อง · คืน focus ให้ตัวที่เปิด · Esc ปิด (export เดิมไม่มี) · โฟกัสเริ่ม · RiskForm เพิ่ม `aria-labelledby`/`aria-describedby` (WCAG 2.1.2 No Keyboard Trap · 2.4.3 Focus Order)

### CR-55 · เทส regression
`asset.test.ts` +2 เคส: slip-only draft (ไม่มี name/type/qty) ต้องถูก `validateAssetDraft` ปฏิเสธ · draft ครบ (brokerChannel=manual) ต้องผ่าน → ล็อกสัญญาที่ UI ต้อง mirror

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | เพิ่มชั้น QA อัตโนมัติ (journey) · แก้ 2 ความไม่สอดคล้องจริงที่เจอ · ปิด advisory a11y ค้าง 3 รอบ |
| Effort | เสร็จ · tsc สะอาด · unit 65/65 · e2e 14/14 (axe 9 หน้า 0 serious + journey 5) · deploy ล่าสุด d2fbb2b8 · commits 507f06e→00a4dc5 (6) |
| Class B | ไม่มี (ไม่มี secret/migration ใหม่) |
| ความปลอดภัย | ยืนยันลูปสลิป prod end-to-end จาก log สด (webhook 200→claim→R2→confirm→Supabase row NVDA) · ตรวจลายเซ็นปลอม 401 คงเดิม |

## 5. ไม่รวมในรอบนี้ (backlog)
- axe บนหน้า gated จริง (/slips, /profile/*) — ต้อง OAuth อัตโนมัติไม่ได้ · Playwright visual-regression (baseline เปราะสำหรับ solo) · gold/SET live price (ไม่มีแหล่งฟรี ToS-clear) · bot rate-limit/memory (รอ activate)

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | All | เปิดคำขอ: QA automation (journey) + แก้ /rebalance 401 + SlipReview↔confirm drift (บังคับ name+qty+type) + a11y modal focus-trap (risk+export) + เทส regression · ไม่มี Class B | system-analyst | เจ้าของโครงการ (solo) |
