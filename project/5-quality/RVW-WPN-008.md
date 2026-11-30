# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-022 (cash/เงินสำรอง currency + QA automation + icon)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-008 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-30 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-022 · CR-WPN-021 · CR-WPN-008 |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE WITH CHANGES
**Scope:** CR-62..65 — preview เพิ่ม/อัปเดต · QA automation · icon คู่ · cash/emergency = จำนวนเงิน+สกุลเงิน · commits f59ad05→9affc86 (6)
**Intent source:** CR-WPN-022
**ยืนยัน:** tsc สะอาด · unit 68/68 · e2e 16/16 · export/cash verify สด

## 2. Correctness
- ✅ `getFxToThb`: THB→1 (ไม่ยิงเน็ต), สกุลอื่น→frankfurter · `getUsdThb` delegate มา (reuse ดี)
- ✅ POST/PATCH resolve fxToThb เฉพาะเมื่อมี currency · ดึงไม่ได้ (null) → คงเรตเดิม (ไม่ throw)
- ✅ `isCashLike = type===cash || category===emergency` · effective draft บังคับ quantity=1/broker='cash' ก่อน validate → ผ่าน
- ✅ edit cash: patch ส่ง currency → route แปลง fxToThb · verify สด: USD cash คูณเรตกลางถูก (×33.93)

## 3. Reuse / Clarity
- ✅ `isCashLike` สื่อความหมายชัด (ไม่ใช่แค่ cash) · `importSheetValues`/preview reuse logic
- [MINOR] ลิสต์ `CURRENCIES` ซ้ำ 2 ที่ (app/add + AssetList) → ควรดึงเป็น const ร่วมใน asset.ts
- [MINOR] UX: ในหน้าเพิ่ม ตัวเลือก "หมวด" อยู่ใต้ช่องจำนวน → เลือก emergency แล้วฟอร์มด้านบนสลับ (ลำดับทวนเล็กน้อย · เจ้าของรับทราบ)

## 4. Maintainability
- [MINOR] `fxToThb` cost-leg: ถ้า frankfurter ล่มตอนบันทึก USD-cash → fxToThb คง 1 → cost leg ต่ำ (แต่ value leg ยังถูกผ่าน valueFx สด) → P&L เพี้ยนชั่วคราว แก้ได้ด้วยแก้ไขซ้ำ · สกุลที่ไม่ใช่ USD (EUR/JPY) ไม่มี live valueFx → ใช้เรตกลางตอนบันทึก (documented CR-022 §5)
- [MINOR] edit cash บังคับ quantity=1 เสมอ → ถ้าเคยเป็น holding มีหน่วยจริงแล้วถูกจัดเป็น emergency จะเสียจำนวนหน่วย (ตรงเจตนา "เงินสำรอง=จำนวนเงิน" · ยอมรับได้)

## 5. สรุป
ไม่มี BLOCKER/MAJOR · minor = CURRENCIES ซ้ำ, FX-outage cost-leg, live FX เฉพาะ USD, UX ลำดับหมวด → **APPROVE WITH CHANGES** (เก็บ minor เป็น backlog)

## 6. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-30 | ทั้งหมด | ทบทวน CR-022 (cash/emergency currency + preview + QA automation + icon) · APPROVE WITH CHANGES · 0 BLOCKER/MAJOR · minor = CURRENCIES ซ้ำ 2 ที่, FX-outage cost-leg, live FX เฉพาะ USD, ลำดับช่องหมวดในหน้าเพิ่ม | code-reviewer | เจ้าของโครงการ (solo) |
