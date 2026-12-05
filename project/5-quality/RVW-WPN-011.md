# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-025 (Google-only SSO + empty-state)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-011 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-12-05 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-025 · CR-WPN-015/018 |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE WITH CHANGES
**Scope:** CR-75 ตัด LINE login · CR-76 empty-state · CR-77 test/README · commits fe2c670→a4087db
**Intent source:** CR-WPN-025
**ยืนยัน:** tsc สะอาด · unit 74/74 · e2e 16/16

## 2. Correctness
- ✅ CR-75: เอา `Line` provider + import + ปุ่มออกครบ (grep ไม่เหลือ LineIcon/'line' ที่ใช้งาน) · OA/webhook ใช้ `event.source.userId` (messaging) ไม่พึ่ง session → ไม่กระทบ · resolveUserKey เว็บ → `google:email` เสมอ (LINE branch เป็น dead code · ไม่ทำงานผิด)
- ✅ CR-76: loadAssets แยก 3 เคสถูก — login+มีของ→จริง · login+ว่าง→`[]`+isDemo=false · ไม่ login→demo · pages เช็ก `!isDemo && assets.length===0` โชว์ CTA · anonymous (เทส) ยังเห็น demo → journey/axe ไม่กระทบ
- ✅ CR-77: format.test ครอบ fmt/compact (threshold M/k, ติดลบ, ปัดเศษ)

## 3. Reuse / Clarity
- ✅ empty-state ใช้ Link+btn เดิม · README root = app README + ปรับ path (docs/→full, cd, source note) จุดเดียว sync
- [MINOR] auth.ts เหลือ dead branch `if (account.provider === 'line')` + Session.lineUserId + comment '`google | line`' — ไม่อันตราย แต่ถ้าจะ lean ลบได้ (เลี่ยงความเข้าใจผิดว่ายังรองรับ LINE login)

## 4. Maintainability
- [MINOR] พอร์ตเก่าใต้ `line:<id>` (ถ้าเคยมี) เข้าไม่ได้ทางเว็บหลังตัด LINE login — ในเคสจริงไม่มีข้อมูลกำพร้า (ของผู้ใช้อยู่ `google:email` · `line:U799` reset เป็น 0 แล้ว) · documented CR-025 §4
- [MINOR] `AUTH_LINE_ID/SECRET` เลิกใช้ — เก็บ env ไว้ก็ไม่เสียหาย (หรือลบทีหลัง)

## 5. สรุป
ไม่มี BLOCKER/MAJOR · minor = dead `line` branch/env, พอร์ต line:* เข้าไม่ได้ (ไม่มีจริง) → **APPROVE WITH CHANGES**

## 6. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-12-05 | ทั้งหมด | ทบทวน CR-025 (Google-only SSO + empty-state + test/README) · APPROVE WITH CHANGES · 0 BLOCKER/MAJOR · minor = dead line branch/env, พอร์ต line:* เข้าไม่ได้ (ไม่มีข้อมูลจริง) | code-reviewer | เจ้าของโครงการ (solo) |
