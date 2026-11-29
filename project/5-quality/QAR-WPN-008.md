# รายงานผลการประกันคุณภาพ — WealthPlanner · รอบ CR-021 (Google Sheet import + auth refresh)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | QAR-WPN-008 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-021 · RVW-WPN-007 |
| ผู้จัดทำ | quality-assurance (บทบาท, solo) |

---

## Quality Assurance — CR-WPN-021

**Verdict:** PASS WITH ADVISORIES
**Scope:** Google Sheet import (ทำให้ใช้ได้จริง) · prompt:consent · header-detection · error UX · ลบ CSV · rename ปุ่ม
**Spec source:** CR-WPN-021 · CR-WPN-008 เฟส 3 · REQ-WPN-001 F005 · WCAG 2.2 AA

### Functional            [PASS]
- ✅ **Sheet import ยืนยัน end-to-end บน prod (log สด + Supabase):** /import → ตรวจสอบข้อมูล (preview) → ยืนยันนำเข้า → **29 รายการ (source=import)** เข้าพอร์ตจากชีตจริงผู้ใช้ (BTC/BNB/ทอง 96.5%/AMZN/VOO/…)
- ✅ แก้ไล่ 3 ชั้นครบ: (1) 401 Sheets ← prompt:consent คืน refresh_token (log ยืนยันหลังแก้ไม่มี 401) · (2) header mismatch ← auto-detect ข้ามแถว title "📦 Assets…" · (3) UX ปุ่ม 2 สเต็ปชัดขึ้น
- ✅ error path ชัด: 401→needReauth+ปุ่ม login · 403→ไม่มีสิทธิ์ชีต · header→เหตุผล+หัวที่เจอ
- ✅ unit 68/68 (รวม importSheetValues: title-skip / header-row-1 / no-match) · นโยบาย F005 "รายงานแถวผิด ไม่นำเข้าเงียบ" คงอยู่

### Visual & Design System [PASS]
- ✅ /import สะอาดขึ้นหลังลบ CSV (เหลือการ์ด Sheet import เดียว) · ปุ่ม "ตรวจสอบข้อมูล"/"ยืนยันนำเข้า" ใช้ btn-ghost/btn-primary ตาม token เดิม
- ✅ notice/err-block ใช้คลาสเดิม ไม่มี hardcode สี

### Accessibility (WCAG 2.2 AA) [PASS]
- ✅ axe /import 0 serious/critical หลังเขียนหน้าใหม่ · ปุ่ม/label/notice(role=status) ครบ · ปุ่ม login ใน error เป็น `<a>` โฟกัสได้

### Gaps
- **import ไม่ idempotent** (RVW-007 MAJOR): กดยืนยันซ้ำ/นำเข้าชีตเดิมอีก = แถวซ้ำใน Supabase → advisory ให้ผู้ใช้ระวัง + backlog dedupe · ทดสอบ import อัตโนมัติเต็ม path ทำไม่ได้ (ต้อง Google OAuth session จริง) — verify ด้วย log สด + unit mapping แทน

## สรุป
0 BLOCKER · 1 MAJOR (idempotency) เป็น advisory/backlog ไม่ขวางปล่อย (ฟีเจอร์ทำงานถูกต้องใน happy path, ยืนยันจริง 29 แถว) → **PASS WITH ADVISORIES**

## Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | ทั้งหมด | QA CR-021 · PASS WITH ADVISORIES · 0 BLOCKER · Sheet import verified prod end-to-end (29 แถว) · unit 68/68, e2e 14/14 (axe /import 0 serious) · advisory = import ไม่ idempotent (นำเข้าซ้ำได้) + consent ทุก login จน verify | quality-assurance | เจ้าของโครงการ (solo) |
