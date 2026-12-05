# Change request — WealthPlanner · ตัด LINE web-login (Google-only SSO) + empty-state + README/docs

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-025 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-12-05 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-015 (SSO-only) · CR-WPN-018 (OA linking) · CR-WPN-006 (portfolio store) · REQ-WPN-001 F002/F008 |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-12-05 — เจอ "เชื่อมบัญชีไม่ได้" ซ้ำๆ → วิเคราะห์เจอ dual-identity → เลือกตัด LINE web-login (option A) |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-12-05 |

---

## 1. Why this is a request, not an edit

เปลี่ยนวิธี login (ตัด provider) + เปลี่ยนพฤติกรรมหน้าพอร์ตเมื่อว่าง → กระทบ F008 (auth) + F002 (portfolio view) · เป็นการแก้ root cause เชิงสถาปัตยกรรมตัวตนผู้ใช้ → ออกเป็นคำขอ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-75 | ตัด LINE web-login → **Google-only SSO** (แก้ dual-identity) | F008 | — |
| CR-76 | บัญชี login แล้วแต่ว่าง → empty-state (ไม่โชว์เดโมที่คล้ายของจริง) | F002 | — |
| CR-77 | format.ts unit test + README (homepage ที่ root · Google-only · docs section · คู่มือ domain/OAuth) | — | — |

ไม่มี Class B ใหม่ (`AUTH_LINE_ID/SECRET` เลิกใช้สำหรับ login · ไม่มี migration/secret ใหม่)

---

## 3. Requests

### CR-75 · ตัด LINE web-login (root cause ของ "เชื่อมบัญชีไม่ได้")
**ปัญหา:** คน 1 คนมี 2 portfolio key — `google:<email>` (login Google) vs `line:<id>` (login LINE บนเว็บ) — เชื่อมด้วย KV (`emaillink:*`/`oa:*`) ที่เปราะ (หายตอน factory reset / สลับ provider) → เห็นพอร์ตคนละตัว
**แก้:** เอา NextAuth `Line` provider ออกจาก `src/auth.ts` + ปุ่ม LINE ออกจาก `app/login/LoginForm.tsx` → ตัวตนเว็บเหลือ `google:email` เดียว ไม่มี drift ·
**LINE OA/Messaging ไม่กระทบ** (สลิป/สรุปพอร์ต/แจ้งเตือน ใช้ `LINE_CHANNEL_*` คนละตัวกับ login) · `session.lineUserId` เป็น undefined เสมอสำหรับเว็บ (branch `provider==='line'` ใน jwt callback เป็น dead code ไม่อันตราย)

### CR-76 · empty-state
`loadAssets`: ผู้ใช้ที่ login แล้ว + ไม่มี holdings → คืน `assets: [], isDemo: false` (เดิม fallback เป็น `sampleAssets` ที่ดูเหมือนของจริง → สับสนหลัง factory reset) · เดโมแสดงเฉพาะ **ยังไม่ login** (พรีวิว) · หน้าแรก + /assets โชว์ CTA "เพิ่มสินทรัพย์ / นำเข้าจากชีต"

### CR-77 · test + docs
`format.test.ts` (fmt/compact · เติมช่องว่าง) → unit 74 · README แอปโชว์ที่ **repo root** (GitHub homepage) + sync บน main · ปรับ Auth เป็น Google-only · เพิ่ม docs section · คู่มือ `custom-domain-setup.md` + `google-oauth-verification.md` (ไว้อนาคต · custom domain ถูกเลื่อน เพราะ `.co` เสียเงิน ใช้ pages.dev ฟรีต่อ)

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | ปิด root cause ปัญหาเชื่อมบัญชีซ้ำซ้อน (ตัวตนเว็บเหลือเดียว) + หน้าว่างชัดเจน + repo/README เป็นระเบียบ |
| Effort | เสร็จ · tsc สะอาด · unit 74/74 · e2e 16/16 · deploy 0b48af2a · commits fe2c670→a4087db |
| Class B | ไม่มีใหม่ (AUTH_LINE_* เลิกใช้สำหรับ login) |
| ความเสี่ยง | พอร์ตเก่าใต้ `line:<id>` (ถ้ามี) เข้าไม่ได้ทางเว็บแล้ว — แต่ของผู้ใช้อยู่ใต้ `google:email` (31 รายการ) · `line:U799` ถูก factory-reset ไปแล้ว (0) → ไม่มีข้อมูลกำพร้าจริง |

## 5. ไม่รวมในรอบนี้ (backlog)
- custom domain + Google verification (เลื่อน · ใช้ pages.dev ฟรี · คู่มือพร้อมแล้ว) · ลบ dead branch `provider==='line'` ใน auth.ts (cosmetic)

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-12-05 | All | เปิดคำขอ: ตัด LINE web-login → Google-only SSO (แก้ dual-identity ต้นเหตุ "เชื่อมบัญชีไม่ได้") + empty-state (ไม่โชว์เดโมเมื่อ login แล้วว่าง) + format test + README homepage/Google-only · ไม่มี Class B | system-analyst | เจ้าของโครงการ (solo) |
