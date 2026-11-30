# Change request — WealthPlanner · เงินสด/เงินสำรองเป็นจำนวนเงิน+สกุลเงิน + QA automation + icon + preview นำเข้า

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-022 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-30 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-021 (Sheet import) · CR-WPN-008 เฟส 1/2 (currency/FX) · CR-WPN-020 (journey QA) · REQ-WPN-001 F001/F004/F005 |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-11-29/30 ระหว่างไล่เทสทีละเคส — เงินสดควรใส่แค่จำนวนเงิน+สกุลเงิน · icon · automate เคสที่ยังไม่เทส |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-11-30 |

---

## 1. Why this is a request, not an edit

เพิ่ม `currency` เข้าโมเดล AssetDraft (ไม่เคยมี) + เปลี่ยนพฤติกรรมฟอร์มสำหรับเงินสด/เงินสำรอง + ดึง FX ราคากลางอัตโนมัติ → กระทบ F001 (เพิ่ม/แก้สินทรัพย์) + F004 (FX) + e2e · รวม QA automation + UI polish ที่ทำคู่กัน → ออกเป็นคำขอ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-62 | นำเข้า: preview แยก "เพิ่มใหม่ X · อัปเดต Y" ก่อนยืนยัน | F005 import | — |
| CR-63 | QA automation: gated-API contracts (401) + สะพานสลิป→/add | ทั้งระบบ | — |
| CR-64 | จับคู่ icon export↑ (ArrowUpFromLine) / import↓ (ArrowDownToLine) | UI | — |
| CR-65 | เงินสด + เงินสำรองฉุกเฉิน = จำนวนเงิน + สกุลเงิน (ไม่มีหน่วย) · FX ราคากลาง | F001/F004 | — |

ไม่มี Class B ใหม่ (คอลัมน์ `currency`/`fx_to_thb` มีอยู่แล้วใน holdings · frankfurter ใช้อยู่เดิม · ไม่มี secret/migration)

---

## 3. Requests

### CR-62 · preview เพิ่ม/อัปเดต
`/api/import/sheet` (commit=false) ดึง holdings เดิมมาเทียบชื่อ → ตอบ `newCount`/`updateCount` · UI โชว์ "พบ N · เพิ่มใหม่ X · อัปเดต Y" ก่อนกดยืนยัน (idempotency-aware · ต่อ CR-021)

### CR-63 · QA automation (ปิดเคสที่ automate ได้)
`e2e/journey.spec.ts` +2: (ก) `POST /api/{export,import}/sheet, /api/holdings, /api/slips/confirm` ไม่มี session → 401 + `GET /api/prefs` → 401 (ล็อกไม่รั่วข้อมูล · ครอบ export ระดับ contract) · (ข) `/add?from=slip&...` seed ชื่อ/ประเภท/โบรก + แบนเนอร์ · e2e 16/16

### CR-64 · icon คู่ ขึ้น/ลง
Export (ExportSheetButton) `FileSpreadsheet`→`ArrowUpFromLine` · Import (/assets topbar + ปุ่มยืนยัน /import + เมนูโปรไฟล์) `FileUp`→`ArrowDownToLine` · ภาษา icon สอดคล้อง import↓/export↑

### CR-65 · เงินสด/เงินสำรอง = จำนวนเงิน + สกุลเงิน
`AssetDraft` เพิ่ม `currency?` (ดีฟอลต์ THB) · ฟอร์มเพิ่ม(/add)+แก้ไข(/assets): เมื่อ **type=cash หรือ category=emergency** (`isCashLike`) → ซ่อน จำนวนหน่วย/ราคาต่อหน่วย/ticker/ราคาปัจจุบัน/broker · แสดง จำนวนเงิน + สกุลเงิน (THB/USD/EUR/JPY/GBP/CNY/SGD) · เบื้องหลัง quantity=1, broker='cash' · `prices.getFxToThb(currency)` ดึงราคากลาง (frankfurter/ECB, THB=1) · `/api/holdings` POST+PATCH resolve `fxToThb` สำหรับสกุลต่างชาติ → มูลค่า THB ใช้เรตกลาง (USD อัปเดตสดต่อเนื่องผ่าน valueFx) · `HoldingPatch`+`updateHolding` รับ currency/fxToThb

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | รองรับเงินสด/เงินสำรองต่างสกุลจริง (เดิมกรอก currency ไม่ได้เลย) · ปิดช่องเทสด้วย automation + ยืนยัน export/edit-delete สด |
| Effort | เสร็จ · tsc สะอาด · unit 68/68 · e2e 16/16 · deploy ล่าสุด 22cf4bbb · commits f59ad05→9affc86 (6) |
| Class B | ไม่มีใหม่ · FX ราคากลางผ่าน frankfurter (ไม่ต้อง key) |
| ความปลอดภัย | gated-API ยืนยัน 401 unauth · FX ดึง server-side · verify สด: export ได้ลิงก์, cash edit ฟอร์มถูกต้อง, USD cash คูณเรตกลางถูก |

## 5. ไม่รวมในรอบนี้ (backlog)
- applyLivePrices รองรับ live FX ทุกสกุล (ตอนนี้ live เฉพาะ USD · สกุลอื่นใช้เรตกลางตอนบันทึก) · เลือกแท็บชีต (gid) dropdown · เคส 3 LINE text round-trip (เทสสด · ยังไม่ทำ)

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-11-30 | All | เปิดคำขอ: เงินสด/เงินสำรอง = จำนวนเงิน+สกุลเงิน (FX ราคากลาง) + preview นำเข้าเพิ่ม/อัปเดต + QA automation (gated-API 401, สะพานสลิป) + icon คู่ขึ้น/ลง · ไม่มี Class B ใหม่ | system-analyst | เจ้าของโครงการ (solo) |
