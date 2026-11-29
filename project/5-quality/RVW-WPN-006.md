# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-020 (QA automation + drift fix + modal a11y)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-006 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-020 · QAR-WPN-004/005/006 (ปิด advisory modal focus-trap) · CR-WPN-010 |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE
**Scope:** CR-51..55 — journey QA suite · /rebalance 401 fix · SlipReview↔confirm drift · modal focus-trap (risk+export) · regression tests · commits 507f06e→00a4dc5 (6)
**Intent source:** CR-WPN-020
**ยืนยัน:** `tsc` สะอาด · unit 65/65 · e2e 14/14 (axe 9 หน้า 0 serious + journey 5)

## 2. Correctness
- ✅ CR-52: `loggedIn={!!userKey}` จาก server page → `if(!loggedIn) return` กั้น fetch prefs · ยืนยัน console สะอาดบน /rebalance จาก journey test
- ✅ CR-53: client บังคับ name+qty(>0)+assetType ก่อนยิง → ตรงกับ `validateAssetDraft` ที่ confirm เรียก (name/type/quantity/costPrice/brokerChannel) · `portfolio` ส่งเสมอ (ไม่ใช่ conditional) → ไม่เกิดเคส confirm 422 เงียบ
- ✅ CR-54: focus-trap กัก Tab/Shift+Tab, คืน focus ผ่าน `restoreFocusRef` ตอน effect cleanup (ทั้งปิดปกติ + unmount), guard `!dialogRef.current?.contains(active)` กันโฟกัสหลุด · Esc ปิดทั้งสอง modal
- ✅ CR-51: journey ใช้ `maxRedirects:0`/`failOnStatusCode:false` ถูกต้องสำหรับเช็ก redirect/สถานะ · webhook health + bad-signature 401 ไม่ต้องใช้ secret

## 3. Reuse / Clarity
- [MINOR] focus-trap logic ซ้ำใน `RiskForm` + `ExportSheetButton` (เกือบเหมือนกัน) → ถ้าเพิ่ม modal ที่ 3 ควรแยกเป็น hook `useFocusTrap(ref, open, onClose)` · ตอนนี้ 2 จุด ยอมรับได้ (ยังไม่ over-abstract)
- ✅ `.req` ดาวแดงใช้ token `var(--loss)` ไม่ hardcode · การแยก npm script e2e/a11y/journey อ่านชัด

## 4. Maintainability
- [MINOR] type cast `addedToPortfolio?: boolean` ยังคงอยู่ใน SlipReview (route ส่งฟิลด์นี้จริง) — ไม่ได้ใช้แล้วหลังรวมข้อความสำเร็จ แต่ไม่ผิด (เป็น type ของ response จริง)
- [MINOR] journey.spec รันกับ production (baseURL=prod) → ต้อง deploy ก่อนเทสจึงสะท้อนของจริง · เป็นดีไซน์ตั้งใจ (smoke prod) ไม่ใช่ข้อบกพร่อง
- ✅ regression เทสล็อกสัญญา slip→portfolio ไว้ชัด (ป้องกัน drift เดิมกลับมา)

## 5. สรุป
ไม่มี BLOCKER/MAJOR · เหลือเฉพาะ MINOR ที่ documented (focus-trap hook เมื่อมี modal ที่ 3, type cast ตกค้าง, journey ผูก prod) → **APPROVE** · ปิด advisory "modal focus-trap" ที่ค้างจาก QAR-004/005/006

## 6. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | ทั้งหมด | ทบทวน CR-020 (journey QA + /rebalance 401 + SlipReview drift + modal focus-trap + regression tests) · APPROVE · 0 BLOCKER/MAJOR · minor = focus-trap hook (เมื่อมี modal ที่3), type cast ตกค้าง, journey ผูก prod | code-reviewer | เจ้าของโครงการ (solo) |
