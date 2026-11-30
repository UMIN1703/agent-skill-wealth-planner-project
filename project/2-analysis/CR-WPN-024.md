# Change request — WealthPlanner · ราคาหุ้นไทย (SET) แบบสด + README โปรเจกต์

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-024 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-12-01 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-014/016 (ราคาสด/FX) · REQ-WPN-001 F003/F004 · O1 (ToS แหล่งราคา) |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-11-30/12-01 — ขอทางเลือกราคาหุ้นไทย (เดิม deferred เพราะไม่มีแหล่ง ToS-clear) → เลือกใช้ Yahoo `.BK` ยอมรับ trade-off |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-12-01 |

---

## 1. Why this is a request, not an edit

เพิ่มแหล่งราคาใหม่ (หุ้นไทย SET) ที่เดิม "blocked" เพราะ ToS → เป็นการตัดสินใจเชิงนโยบาย (รับความเสี่ยง ToS-gray แลกฟีเจอร์) + เพิ่ม logic ราคาสด → ออกเป็นคำขอ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-73 | ราคาหุ้นไทย (SET) แบบสด ผ่าน Yahoo Finance `.BK` | F003/F004 | — |
| CR-74 | README โปรเจกต์ (เอกสารประกอบ) | — | — |

ไม่มี Class B (ไม่ต้อง key/secret/migration)

---

## 3. Requests

### CR-73 · ราคาหุ้นไทย (SET) สด
`prices.getThaiStockQuotes(symbols)` — เรียก Yahoo v8 chart `<SYM>.BK` → `regularMarketPrice` เป็น **บาท** · keyless · parallel (จำกัด 20 ตัว) · cache 5 นาที · best-effort (ล้มเหลว = ข้าม symbol นั้น) ·
`applyLivePrices` เพิ่ม `isThaiStock` (category/type = 'หุ้นไทย') → `marketPrice` + `valueFx=1` (ราคาเป็นบาทตรง) + `priceLive` · ใช้ `symbol`/ticker latin จากชื่อ ·
**ข้อควรรู้ (O1):** Yahoo endpoint **ไม่เป็นทางการ** (ToS ไม่ชัด · อาจเปลี่ยน/บล็อก) — เจ้าของรับ trade-off · มี graceful fallback กลับไปราคาที่กรอกเองถ้าดึงไม่ได้ (ไม่พัง)

### CR-74 · README
`project/4-build/wealthplaner/README.md` — ภาพรวม/ฟีเจอร์/สถาปัตยกรรม (mermaid)/ตัวแปรแวดล้อม/สคริปต์/deployment/คุณภาพ · ไม่มีค่า secret · อ้าง `.env.local.example` ที่มีจริง

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | หุ้นไทยในพอร์ตแสดงราคาสด (เดิมกรอกเอง) — ปิดช่องว่างราคา SET ที่ค้างมานาน |
| Effort | เสร็จ · tsc สะอาด · unit 71/71 · deploy d109ae97 · commits 1eaec13(README) + 58ea48c(SET) · verify สด PTT 38.3/KBANK 253/CPALL 51.25 |
| Class B | ไม่มี (keyless) |
| ความเสี่ยง | Yahoo ToS-gray + endpoint ไม่ทางการ (อาจพัง) → **mitigated ด้วย graceful fallback + cache** · ไม่กระทบความถูกต้องของต้นทุน (เติมแค่ราคาตลาด) |

## 5. ไม่รวมในรอบนี้ (backlog)
- ราคาทองคำไทยแบบสด (ยังไม่มีแหล่งสะอาด · frankfurter ไม่มี XAU · scrape goldtraders เปราะ) — คงกรอกมือ · SET ผ่านแหล่งทางการ (Settrade/SET licensed) ถ้าต้องการความชัวร์ 100%

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-12-01 | All | เปิดคำขอ: ราคาหุ้นไทย (SET) สดผ่าน Yahoo `.BK` (keyless, best-effort, fallback · ToS-gray เจ้าของรับ trade-off) + README โปรเจกต์ · ไม่มี Class B | system-analyst | เจ้าของโครงการ (solo) |
