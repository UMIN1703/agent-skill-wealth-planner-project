# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-024 (ราคาหุ้นไทย SET)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-010 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-12-01 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-024 · CR-WPN-014/016 |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE WITH CHANGES
**Scope:** CR-73 ราคาหุ้นไทย SET (Yahoo .BK) · CR-74 README · commits 1eaec13 + 58ea48c
**Intent source:** CR-WPN-024
**ยืนยัน:** tsc สะอาด · unit 71/71 · verify สด (PTT/KBANK/CPALL)

## 2. Correctness
- ✅ `getThaiStockQuotes`: parse `.chart.result[0].meta.regularMarketPrice` + ยืนยัน currency=THB · parallel + จำกัด 20 · best-effort (ล้มเหลว→ข้าม · ไม่ throw)
- ✅ `applyLivePrices` isThaiStock: `valueFx=1` ถูก (ราคา Yahoo เป็นบาทตรง) · ใช้ else-if ไม่ชนกับ foreign/crypto · ชื่อ ticker latin → stockSymOf ดึงได้
- ✅ fallback: ดึงไม่ได้ → คงราคาที่กรอก (priceLive ไม่ตั้ง) ไม่กระทบต้นทุน/P&L หลอก

## 3. Reuse / Clarity
- ✅ reuse `jget`(+headers) · `stockSymOf` · รูปแบบเดียวกับ crypto/foreign stock branch
- [MINOR] per-symbol fetch (N requests) — ยอมรับได้สำหรับพอร์ตทั่วไป · ถ้าหุ้นไทยเยอะมากค่อยพิจารณา batch `/v7/quote` (แต่ต้อง crumb · ยุ่งกว่า)

## 4. Maintainability
- [MAJOR→advisory] **แหล่ง Yahoo ไม่เป็นทางการ (ToS-gray · อาจเปลี่ยน schema/บล็อก IP)** → ความเสี่ยงเชิง operational ไม่ใช่ code defect · mitigated: best-effort + cache 5 นาที + graceful fallback · เจ้าของรับ trade-off (documented CR-024 §4) · ถ้าพังในอนาคต หน้าพอร์ตยังทำงาน (กลับไปราคาที่กรอก)
- [MINOR] ไม่มี unit test (ฟังก์ชันพึ่ง network เหมือน price fn อื่น) — verify ด้วย probe สด

## 5. สรุป
ไม่มี BLOCKER · ไม่มี MAJOR เชิงโค้ด (ToS เป็น advisory เชิงนโยบายที่เจ้าของรับแล้ว + fallback ครบ) → **APPROVE WITH CHANGES**

## 6. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-12-01 | ทั้งหมด | ทบทวน CR-024 (SET prices + README) · APPROVE WITH CHANGES · 0 BLOCKER · advisory = Yahoo ToS-gray (mitigated fallback/cache · เจ้าของรับ), per-symbol fetch, ไม่มี unit (network) | code-reviewer | เจ้าของโครงการ (solo) |
