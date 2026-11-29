# Change request — WealthPlanner · ทำ Google Sheet import ให้ใช้ได้จริง + แก้ Google token (refresh) + ลบ CSV

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-021 |
| ฉบับแก้ไขครั้งที่ | 01 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-008 (เฟส 3 Sheet import) · CR-WPN-002 (Google OAuth/F009) · REQ-WPN-001 F005 |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-11-29 ("เทสหน้านำเข้า sheet") → เทสสด prod เจอ 3 บั๊กต่อเนื่อง → แก้จนนำเข้าได้จริง + ปรับ UX |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-11-29 |

---

## 1. Why this is a request, not an edit

เทสฟีเจอร์ Sheet import (CR-008 เฟส 3) แบบ end-to-end บน prod เป็นครั้งแรก แล้วพบว่ายังนำเข้าไม่ได้จริง — ต้องแก้ 3 จุด รวมถึง **เปลี่ยน config Google OAuth (คืน `prompt:consent`)** ซึ่งกลับทิศการตัดสินใจเดิม + กระทบทั้ง import และ export → ออกเป็นคำขอ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-56 | คืน `prompt:consent` ใน Google OAuth → ได้ refresh_token (token ไม่ตายใน 1 ชม.) | F009/import/export | Google consent (config, ไม่มี secret ใหม่) |
| CR-57 | Sheet import หาแถวหัวคอลัมน์จริงเอง (ข้ามแถว title) | F005 import | — |
| CR-58 | import route: error 401/403/header ชัดเจน + ปุ่ม "login Google ใหม่" (needReauth) | F005 import | — |
| CR-59 | ลบส่วน CSV paste ออกจาก /import (เหลือ Google Sheet import) | F005 import | — |
| CR-60 | เปลี่ยนชื่อปุ่ม "ดูตัวอย่าง" → "ตรวจสอบข้อมูล" | F005 import | — |

---

## 3. Requests

### CR-56 · คืน prompt:consent (ต้นเหตุ Sheets 401)
`src/auth.ts` Google provider: การเอา `prompt:'consent'` ออกก่อนหน้า (เพื่อซ่อนหน้าเตือน unverified) ทำให้ Google **ไม่คืน refresh_token** → access token หมดอายุ ~1 ชม. แล้ว refresh ไม่ได้ → **Sheets API 401 UNAUTHENTICATED** ทั้ง `/api/import/sheet` และ `/api/export/sheet` (ผู้ใช้ที่ login Google) · คืน `access_type:'offline'` + `prompt:'consent'` → ทุก login ได้ refresh_token → JWT callback ต่ออายุ `session.accessToken` เอง · เสริม `getGoogleAccessToken` (เส้น KV สำหรับ LINE+เชื่อม Google) ให้ force-refresh เมื่อมี refresh_token

### CR-57 · auto header-row detection
`src/lib/import.ts` `importSheetValues(values)` ใหม่: สแกน 15 แถวแรกหาแถวที่มีทั้งคอลัมน์ Asset/Ticker และ Cost แล้ว map จากแถวนั้น · แก้เคสชีตจริงที่มีแถว title "📦 Assets — สินทรัพย์ที่ถือปัจจุบัน" บรรทัดแรก (เดิมยึดบรรทัด 1 = หัวตาราง → ไม่เจอคอลัมน์)

### CR-58 · error ชัดเจน
route คืน `needReauth:true` + ข้อความ "ออกจากระบบแล้วเข้าสู่ระบบด้วย Google ใหม่" เมื่อ Sheets 401 (UI โชว์ปุ่ม login) · 403 → "ไม่มีสิทธิ์เข้าถึงชีต" · header ไม่ตรง → คืน `reason` + หัวที่เจอจริง (เดิมไม่มี reason → UI โชว์ข้อความกว้างๆ) + log แถวแรกๆ ไว้ diagnose

### CR-59 · ลบ CSV paste
`/import` เอา section CSV paste ออก (Sheet import ครอบคลุมแล้ว) · `importAssets`/`IMPORT_COLUMNS` lib + เทส F005 คงไว้ (ไม่มี UI ตาย)

### CR-60 · เปลี่ยนชื่อปุ่ม
"ดูตัวอย่าง" → "ตรวจสอบข้อมูล" (สื่อความหมายชัดขึ้น)

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | ทำ Sheet import (CR-008 เฟส 3) ให้ใช้ได้จริง end-to-end เป็นครั้งแรก + ทำให้ Drive/Sheets token ไม่ตายใน 1 ชม. |
| Effort | เสร็จ · tsc สะอาด · unit 68/68 (เพิ่ม 3 เทส header-detection) · e2e 14/14 · deploy ล่าสุด 1c9b2d51 · commits f037afc→d46f7dc (6) |
| Class B | เปลี่ยน config Google OAuth (prompt:consent) — ไม่มี secret/migration ใหม่ · **ผลข้างเคียง: หน้า consent/unverified โผล่ทุก login** จนกว่าจะ submit Google OAuth verification |
| ความปลอดภัย | token server-only เหมือนเดิม · import ตรวจ auth + สิทธิ์ชีต (401/403 ชัด) · ยืนยัน import จริง: 29 รายการ (source=import) เข้า Supabase จากชีตผู้ใช้ |

## 5. ไม่รวมในรอบนี้ (backlog)
- **Google OAuth verification** (ลบหน้าเตือน unverified ถาวร · งานเจ้าของ · Batch 6) · เลือกแท็บชีต (gid) จาก dropdown · นำเข้าไฟล์ .xlsx อัปโหลด · กันนำเข้าซ้ำ (idempotent) ตอนนี้ import เพิ่มเป็นแถวใหม่เสมอ

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | All | เปิดคำขอ: ทำ Google Sheet import ใช้ได้จริง — คืน prompt:consent (refresh_token แก้ Sheets 401), auto header-row detection (ข้าม title), error 401/403/header ชัด, ลบ CSV paste, เปลี่ยนชื่อปุ่ม · Class B = Google consent config (ผลข้างเคียง consent ทุก login จน verify) | system-analyst | เจ้าของโครงการ (solo) |
| 01 | 2026-11-29 | §3 (CR-61) | **CR-61 · ปิด MAJOR ของ RVW-WPN-007: import เป็น idempotent** — commit path ดึง holdings เดิมมาเทียบชื่อ (case-insensitive): มีอยู่แล้ว→`updateHolding` (จำนวน/ต้นทุน/ราคา/โน้ต/ticker), ใหม่→`insertHolding(source=import)`, ชื่อซ้ำในชีต→ข้าม · ตอบ {inserted, updated} · UI โชว์ "เพิ่มใหม่ X · อัปเดต Y" + หมายเหตุนำเข้าซ้ำได้ · **ยืนยันจริง: re-import ชีตเดิม → อัปเดต 29/เพิ่ม 0 · count Supabase คง 29 (ไม่ซ้ำเป็น 58)** · tsc สะอาด · deploy e41c44db · commit 708de76 | system-analyst | เจ้าของโครงการ (solo) |
