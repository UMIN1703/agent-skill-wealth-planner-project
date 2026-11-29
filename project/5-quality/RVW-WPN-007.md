# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-021 (Google Sheet import + auth refresh)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-007 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-021 · CR-WPN-008 (เฟส 3) · CR-WPN-002 (OAuth) |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE WITH CHANGES
**Scope:** CR-56..60 — prompt:consent restore · importSheetValues header-detection · error 401/403/header · ลบ CSV · rename ปุ่ม · commits f037afc→d46f7dc (6)
**Intent source:** CR-WPN-021
**ยืนยัน:** tsc สะอาด · unit 68/68 · e2e 14/14 · import จริง 29 แถวเข้า Supabase

## 2. Correctness
- ✅ CR-56: `prompt:'consent'` + `access_type:'offline'` → account.refresh_token มาแน่ → jwt callback เก็บ + ต่ออายุ · แก้ root cause 401 ตรงจุด (พิสูจน์จาก log: หลังแก้ readSheetValues ผ่าน ไม่มี 401)
- ✅ CR-57: `importSheetValues` สแกน 15 แถวแรกด้วยเงื่อนไข "มีทั้ง Asset/Ticker และ Cost" → เจอแถวหัวจริงใต้ title · มีเทสครอบ 3 เคส (title skip / header แถวแรก / ไม่เจอ)
- ✅ CR-58: แยก 401→needReauth, 403, header-mismatch คืน reason+หัวที่เจอ · ไม่ throw (อยู่ใน try)
- ✅ `getGoogleAccessToken` force-refresh เมื่อมี refresh_token: `refreshLink` จะถูกเรียกเฉพาะตอนมี refresh_token → ไม่เกิด throw "no refresh_token" เพิ่ม

## 3. Reuse / Clarity
- ✅ `importSheetValues` ห่อ `importSheetRows` เดิม (reuse logic map ทั้งหมด) ไม่ซ้ำโค้ด · เทส F005 เดิมยังคุม importSheetRows
- [MINOR] เงื่อนไขหาหัวคอลัมน์ใน `importSheetValues.hasCols` ซ้ำ keyword กับ `find` ใน importSheetRows (asset/ticker/cost) — ถ้าชุด keyword เปลี่ยน ต้องแก้ 2 ที่ → พิจารณาดึงเป็นค่าคงที่ร่วม

## 4. Maintainability
- [MAJOR→backlog] **ไม่มี idempotency:** กด "ยืนยันนำเข้า" ซ้ำ = เพิ่มแถวซ้ำใน Supabase (insert เสมอ ไม่ upsert) — ผู้ใช้กดซ้ำ/นำเข้าชีตเดิมอีกรอบจะได้ของซ้ำ · ควรมี dedupe (เช่น key name+source) หรือเตือนก่อน (documented CR-021 §5)
- [MINOR] force-refresh ทุกครั้งใน getGoogleAccessToken เพิ่ม latency ~1 token-exchange ต่อ slip/export/import (ยอมรับได้แลกความชัวร์) · ถ้าซีเรียสค่อยทำ retry-on-401 แทน
- [MINOR] prompt:consent = consent ทุก login (trade-off ที่ documented · หายเมื่อ verify)

## 5. สรุป
ไม่มี BLOCKER · 1 MAJOR = idempotency (ไม่ขวาง merge แต่ควรทำก่อนให้ผู้ใช้นำเข้าบ่อย) → backlog · MINOR = keyword ซ้ำ, force-refresh latency, consent trade-off → **APPROVE WITH CHANGES**

## 6. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | ทั้งหมด | ทบทวน CR-021 (Sheet import + prompt:consent + header-detection + ลบ CSV) · APPROVE WITH CHANGES · 0 BLOCKER · 1 MAJOR = import ไม่ idempotent (นำเข้าซ้ำได้) → backlog · minor = keyword ซ้ำ, force-refresh latency, consent trade-off | code-reviewer | เจ้าของโครงการ (solo) |
