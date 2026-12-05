# บันทึกการปล่อยของและแผนถอยกลับ — WealthPlanner · Cloudflare Pages (preview)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | REL-WPN-001 |
| ฉบับแก้ไขครั้งที่ | 15 |
| วันที่มีผลบังคับใช้ | 2026-12-05 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-025 · QAR-WPN-012 rev 00 · RVW-WPN-011 rev 00 · docs/deploy-cloudflare.md · docs/rollback-rehearsal.md |
| ผู้จัดทำ | devops-release (บทบาท, solo) |

---

## 1. สิ่งที่ปล่อย

1.1 รหัสอ้างอิง — commit `0c6640a` (branch `feature/F008-login-sso`)

1.2 ปลายทาง — Cloudflare Pages (โปรเจกต์ `wealthplaner`, next-on-pages) · **รอบนี้ = preview URL** (ยังไม่ promote production)

1.3 วิธีปล่อย — `npm run deploy` (= `next-on-pages` + `wrangler pages deploy`) หลังทำ provisioning ขั้น A ใน runbook

1.4 เวอร์ชันก่อนหน้าที่ถอยกลับไปได้ — deployment ก่อนหน้าใน Cloudflare Pages (รอบแรกยังไม่มี → rollback = ไม่ promote / ลบ preview)

---

## 2. คำตัดสินและข้อแม้

| รายการ | ผล |
|---|---|
| คำตัดสิน | **GO WITH CONDITIONS** (preview เท่านั้น) |
| ผู้ตัดสิน | เจ้าของโครงการ (solo) |
| วันเวลาที่ปล่อย | 2026-11-21 (เมื่อผู้ใช้รันขั้น A–B) |

Gate inputs: QA = PASS WITH ADVISORIES (ไม่มี BLOCK) · Review = APPROVE · build next-on-pages ผ่าน (22s)

| ข้อแม้ | ผู้รับผิดชอบ | ผล |
|---|---|---|
| preview เท่านั้น — ไม่ promote production จนกว่าตั้ง OAuth/LINE console (ขั้น C) | เจ้าของ | รอ |
| ทำ provisioning: wrangler login + สร้าง KV/R2 + เติม KV id + ตั้ง secrets (ขั้น A) | เจ้าของ | รอ |
| ซ้อม rollback 1 ครั้งหลัง deploy แรก (Cloudflare "Rollback to this deployment") | เจ้าของ | รอ |

---

## 3. สิ่งที่เปลี่ยนไปในสายตาผู้ใช้

- แอปเปิดได้จาก URL สาธารณะ (เดิมเฉพาะ localhost) — หน้าพอร์ต/สินทรัพย์/รายการล่าสุดเรนเดอร์ด้วยข้อมูลเดโม

### สิ่งที่ผู้ใช้ต้องทำ
- ไม่มี (ผู้ใช้ปลายทาง) · ผู้ดูแลทำขั้น A–B ใน runbook

### สิ่งที่ยังพังอยู่และยอมปล่อยไปก่อน (preview)

| เรื่อง | ผลกระทบ | จะแก้เมื่อไหร่ |
|---|---|---|
| login Google/LINE บน preview URL | redirect_uri ยังไม่รองรับ domain preview → ล็อกอินไม่ได้ | ขั้น C (ก่อน production) |
| F009 สลิป (LINE webhook) | webhook ยังชี้ domain เดิม | ขั้น C |
| ราคา/FX live (F003/F004) | ยังไม่มี feed (เฟส 4, รอ O1) | backlog |

---

## 4. แผนถอยกลับ

4.1 ขั้นตอน — Cloudflare Dashboard → Pages → wealthplaner → Deployments → เลือก deployment ก่อนหน้า → **"Rollback to this deployment"** · (preview รอบแรก: แค่ไม่ promote / ลบ preview — prod ไม่ถูกแตะ)

4.2 เวลาที่ใช้โดยประมาณ — ~1 นาที (1 คลิก)

4.3 เคยลองจริงเมื่อไหร่ — **ยังไม่เคย → ข้อแม้: ซ้อม 1 ครั้งหลัง deploy แรก** (preview จึงยอมรับได้เพราะไม่กระทบ production)

4.4 สิ่งที่ถอยกลับไม่ได้ — ไม่มี · migration รอบ CR-WPN-010/011 (`holdings.updated_at`, ตาราง `portfolio_snapshots`) เป็น **additive ล้วน** (เพิ่มคอลัมน์/ตาราง ไม่ลบ/ไม่แก้ของเดิม) → บิลด์เก่าเพิกเฉยได้ ⇒ rollback โค้ดไป deployment ก่อนหน้าปลอดภัย **ไม่ต้อง down-migration** · โค้ด edge rollback ได้เต็มด้วย 1 คลิกใน Cloudflare

---

## 5. แผนเฝ้าดู

| สัญญาณ | เกณฑ์ที่ถือว่าต้องถอยกลับ | ใครเฝ้า | นานเท่าไหร่ |
|---|---|---|---|
| หน้า `/`, `/assets`, `/activity` โหลด | ขึ้น 5xx หรือจอขาว | เจ้าของ | 15 นาทีแรกหลัง deploy |
| Cloudflare Pages build/Functions log | error ซ้ำ ๆ ใน Functions | เจ้าของ | 15 นาทีแรก |

(preview = ความเสี่ยงต่ำ ไม่มีผู้ใช้จริง · เฝ้าสั้น ๆ พอ)

---

## 6. สิ่งที่เกิดขึ้นจริงหลังปล่อย

Deploy สำเร็จ 2026-11-21/22 · **Live: https://preview.wealthplaner.pages.dev** · ทุกหน้าเรนเดอร์ (/ /assets /activity /login /rebalance /add /import ok · /profile 307 redirect ถูกต้อง)

| รายการ | ค่า |
|---|---|
| ผลลัพธ์ | มีปัญหาแต่แก้ได้ ไม่ต้องถอย |
| เวลาที่ใช้กว่าจะรู้ว่ามีปัญหา | ทันที (smoke test curl หลัง deploy แรก เจอ `/` คืน "Not Found") |
| เวลาที่ใช้กว่าจะกลับมาปกติ | ~ภายในรอบ deploy เดียว (upgrade + rebuild + redeploy) |
| สาเหตุ | (1) secrets ยังไม่ตั้ง → /assets /activity error ก่อน (ตั้ง 9 secrets + AUTH_TRUST_HOST ผ่าน) · (2) **บั๊ก next-on-pages 1.13.10 แมป index route** `/` → serve `_next/static/not-found.txt` (หน้าแรกไปอยู่ `/index`) |
| วิธีแก้ | ตั้ง secrets ผ่าน `wrangler pages secret put` · **upgrade @cloudflare/next-on-pages 1.13.10 → 1.13.16** → `/` เรนเดอร์ปกติ |
| สิ่งที่จะทำต่างไปครั้งหน้า | pin next-on-pages ≥1.13.16 · ตั้ง secrets ก่อน smoke test · (ก่อน production: ตั้ง OAuth/LINE console + เปิด KV/R2 สำหรับ F009) |

### 6.1 รอบ CR-WPN-011 (2026-11-24)

| รายการ | ค่า |
|---|---|
| ผลลัพธ์ | สำเร็จ ไม่ต้องถอย · deploy ต่อเนื่องหลายรอบ (โลโก้ dfb33cf5 · rename 29b51fbb · auth 41a0c2f1 · กราฟ e73419d1) ทุกรอบ build next-on-pages ผ่าน |
| migration | รัน 2 ตัวใน Supabase แล้ว ยืนยัน **HTTP 200** ผ่าน PostgREST (holdings.updated_at + portfolio_snapshots) → ปุ่มแก้ไขเซฟได้ + กราฟเก็บประวัติได้ |
| เฝ้าดู | หน้า `/` โหลด + กราฟเรนเดอร์ · recordSnapshot upsert ไม่ throw แม้ตารางเพิ่งสร้าง (best-effort) · ยืนยันด้วยตา (เจ้าของ) = เรียบร้อย |
| ที่ต้องจำครั้งหน้า | DRY `compact()` (RVW minor) · snapshot อาจย้ายเป็น fire-and-forget ลด latency หน้าแรก |

### 6.2 รอบ CR-012/013/014/015 (2026-11-24)

| รายการ | ค่า |
|---|---|
| ผลลัพธ์ | สำเร็จ ไม่ต้องถอย · deploy ต่อเนื่องหลายรอบ (prefs/risk-targets · privacy · ราคาสด · UX/SSO/risk page/icon-btn) ทุกรอบ build next-on-pages ผ่าน · ล่าสุด cd9b8bd9 |
| migration | `user_prefs` (CR-012) รันแล้ว ยืนยัน read 200/upsert 201 · CR-013/014/015 **ไม่มี migration** |
| Gate | RVW-WPN-003 APPROVE WITH CHANGES · QAR-WPN-004 PASS WITH ADVISORIES (0 BLOCKER · MAJOR = rebalance ยังใช้ mock → backlog 4.1) |
| เฝ้าดู | /privacy 200 · ราคา/FX สด (frankfurter.dev ย้ายจาก .app 301 → ชี้ตรง) · หน้าแรก/฿-indicator เรนเดอร์ · ยืนยันด้วยตา (เจ้าของ) |
| ที่ต้องจำครั้งหน้า | /rebalance อ่านพอร์ตจริง (4.1) · เพิ่มฟิลด์ ticker (4.2) · ปิด backlog polish (3.x) |

### 6.3 รอบ CR-016/017/018 (2026-11-28)

| รายการ | ค่า |
|---|---|
| ผลลัพธ์ | สำเร็จ ไม่ต้องถอย · rebalance พอร์ตจริง + ticker + /terms + LINE OA ผู้ช่วย (สรุป/เชื่อมบัญชี/ข้อสังเกต/Flex/แจ้งเตือน) · ทดสอบ LINE/push จริงผ่าน (reply Flex, เชื่อมบัญชี found=1, push 3 type pushed=1) |
| migration/Class B | `holdings.symbol` (รัน+ยืนยัน 201) · KV `oa:*` (เชื่อมบัญชี) · `CRON_SECRET` ตั้งแล้ว (Cloudflare prod + GitHub secret) · rich menu 3 ช่อง ติดตั้งแล้ว |
| เฝ้าดู | webhook ตอบ (signature ตรง prod secret) · /api/cron/push 200 · /terms 200 · rich menu default = เมนู 3 ช่อง (ลบเมนูเก่า 3 อันทิ้ง) |
| ที่ต้องจำครั้งหน้า | **LINE ใช้ราคาที่เก็บ ไม่สด** (ให้ apply live prices) · GitHub workflow อยู่บน `main` (แก้ 2 branch) · 5.6 LLM bot (ออปชัน) |

### 6.4 รอบ CR-019 + polish C/D/F (2026-11-29)

| รายการ | ค่า |
|---|---|
| ผลลัพธ์ | สำเร็จ ไม่ต้องถอย · LINE ราคาสด (ปิด MAJOR), สลิป ticker, modal a11y (C) · axe suite + nav contrast fix + chart aria (D) · brand sweep (F) · บอท LLM key-gated (CR-019) · crypto disclaimer (/terms,/privacy) · ล่าสุด 6210925 |
| Class B | `ANTHROPIC_API_KEY` (ออปชัน · ไม่ตั้ง = บอทปิด ไม่กระทบของเดิม) · ไม่มี migration |
| Gate | RVW-WPN-005 APPROVE · QAR-WPN-006 PASS WITH ADVISORIES (**a11y ผ่าน axe 9/9 0 serious** — ปิด gap) |
| เฝ้าดู | /terms+/privacy 200 (axe ผ่าน) · push ราคาสด pushed=1 · webhook ตอบ · บอทยังไม่ activate (รอ key) |
| ที่ต้องจำครั้งหน้า | activate บอท (ANTHROPIC_API_KEY) + ทดสอบ live · rate-limit บอท · custom domain/verification (external) |

---

## 7. ประวัติการแก้ไข

| ฉบับที่ | วันที่ | ข้อที่แก้ | สาระสำคัญ | เหตุผล |
|---|---|---|---|---|
| 00 | 2026-11-21 | All | release record แรก · GO WITH CONDITIONS สำหรับ preview Cloudflare Pages (commit 0c6640a) · build ผ่าน · ข้อแม้ = provisioning + ซ้อม rollback + ยังไม่ promote prod จนตั้ง OAuth/LINE console | ฉบับแรก |
| 01 | 2026-11-22 | §6 | **Deploy สำเร็จ — live ที่ preview.wealthplaner.pages.dev** · แก้ 2 ปัญหา: ตั้ง 9 secrets + AUTH_TRUST_HOST, และ upgrade next-on-pages 1.13.10→1.13.16 (บั๊ก index route `/`→404) · ปิด KV/R2 binding (free, ไม่ใช้บัตร) · middleware matcher แคบลง | บันทึกผลจริงหลัง deploy |
| 02 | 2026-11-22 | §1,§6 | **Production live ที่ https://wealthplaner.pages.dev (auth ทำงาน)** · แก้ "Server error / configuration": secrets ไปอยู่ production env ซึ่งผูกกับ **production branch = `feature/F008-login-sso`** (ตั้งตอน `npm run deploy` ครั้งแรก) — ต้อง deploy branch นั้น (ใช้ `npm run deploy` จาก branch ปัจจุบัน) ไม่ใช่ --branch preview/main · เพิ่ม `trustHost:true` ใน auth.ts · ลบ endpoint /api/envcheck ชั่วคราว · re-point rich menu → wealthplaner.pages.dev | แก้ปัญหา auth จริง |
| 03 | 2026-11-23 | §3 | deploy งาน CR-WPN-010 ขึ้น production (commit 0e63261): แก้ไข/ลบสินทรัพย์, หน้าสินทรัพย์ accordion/กล่องแยก, F009 KV-free (ปิด R2), Option B (สลิปไม่พึ่ง Google), ส่งออกรายงาน Google Sheet · LINE login/สลิป + Google export + rich menu ใช้งานจริงบนมือถือ · KV SLIP_INDEX bound · ยังค้าง: รัน migration updated_at (ให้ปุ่มแก้ไขเซฟได้) | ส่งมอบฟีเจอร์ CR-010 |
| 04 | 2026-11-24 | §1,§4.4,§6 | **ปล่อย CR-WPN-011 ขึ้น production (deploy e73419d1, code commit 9451142)** — กราฟการเติบโตของพอร์ต (ไฮบริด), เปลี่ยนชื่อแบรนด์ WealthPlanner, โลโก้ login ใหม่, ลดหน้าเตือน Google (prompt consent ครั้งแรก) · **GO** (gate: RVW-WPN-002 APPROVE · QAR-WPN-003 PASS WITH ADVISORIES) · **ปิดเงื่อนไข migration ทั้งหมด**: รัน `holdings.updated_at` + `portfolio_snapshots` ใน Supabase แล้ว ยืนยัน HTTP 200 (ไม่ค้างแล้ว) · rollback-safe เพราะ migration additive (§4.4) · docs commits ff8abf8/475851b ไม่แตะโค้ด (ไม่ต้อง redeploy) | ส่งมอบฟีเจอร์ CR-011 + ปิดหนี้ migration |
| 05 | 2026-11-24 | §6.2 | **ปล่อย CR-012/013/014/015 ขึ้น production (ล่าสุด cd9b8bd9)** — prefs+เป้าหมายตามความเสี่ยง, หน้า privacy, ราคา/FX สด (dual-FX), UX/ดีไซน์ (SSO-only, แบบประเมินหน้าแยก, .icon-btn, แก้ฟอร์ม/topbar) · **GO** (RVW-WPN-003 APPROVE WITH CHANGES · QAR-WPN-004 PASS WITH ADVISORIES · 0 BLOCKER) · migration เพิ่มรอบนี้มีแค่ `user_prefs` (CR-012) รัน+ยืนยันแล้ว · rollback-safe (additive) · MAJOR ค้าง = /rebalance ยังใช้ mock (backlog 4.1) | ส่งมอบ CR-012→015 + ปิดหนี้ gate |
| 07 | 2026-11-29 | §6.4 | **ปล่อย CR-019 + polish C/D/F ขึ้น production (ล่าสุด 6210925)** — LINE ราคาสด (ปิด MAJOR), สลิป ticker, modal a11y, axe suite + nav contrast fix, brand sweep, บอท LLM (key-gated), crypto disclaimer · **GO** (RVW-WPN-005 APPROVE · QAR-WPN-006 PASS WITH ADVISORIES · a11y ผ่าน axe 9/9) · Class B = ANTHROPIC_API_KEY (ออปชัน) · ไม่มี migration · rollback-safe | ปิดหนี้ gate + ส่งมอบ CR-019 |
| 06 | 2026-11-28 | §1,§6.3 | **ปล่อย CR-016/017/018 ขึ้น production** — rebalance พอร์ตจริง+ฟิลด์ ticker (016), หน้า /terms (017), LINE OA ผู้ช่วย (สรุป/เชื่อมบัญชี OA/ข้อสังเกต/Flex/แจ้งเตือน 3 รอบ) (018) · **GO** (RVW-WPN-004 APPROVE WITH CHANGES · QAR-WPN-005 PASS WITH ADVISORIES · 0 BLOCKER) · Class B: migration `holdings.symbol` (รัน+ยืนยัน), KV `oa:*`, `CRON_SECRET` (ตั้งแล้ว prod+GitHub) · rollback-safe (additive) · MAJOR ค้าง = LINE ใช้ราคาที่เก็บไม่สด (backlog) | ส่งมอบ CR-016→018 + ปิดหนี้ gate |
| 15 | 2026-12-05 | §3 (rollback) | **ซ้อม rollback สำเร็จ → G6 เป็น GO · ปลด Class B สุดท้าย** — `rollback.sh` เขียนใหม่ให้ตรง Cloudflare Pages (เดิม Vercel/supabase-reset ผิด); รัน `--rehearse` จริง: build+deploy ขึ้น preview `20c7eb97.wealthplaner.pages.dev` + health 200 · **36s** · production ไม่ถูกแตะ · DB additive (ไม่ถอย schema) · หลักฐาน `rollback-rehearsal.log` ("rehearse ok") · **ยืนยันผ่านศูนย์บัญชาการ (/api/run): G1→G6 ผ่านครบ · pipeline ถึง release** · ไม่มี Class B / MAJOR ค้างแล้ว · คู่มือ `docs/rollback-rehearsal.md` | ปิดเงื่อนไข rollback-rehearsal ของ release gate |
| 14 | 2026-12-05 | §6.4 | **ปล่อย CR-025 ขึ้น production (ล่าสุด 0b48af2a · commits fe2c670→a4087db)** — ตัด LINE web-login → Google-only SSO (แก้ root cause "เชื่อมบัญชีไม่ได้" ซ้ำๆ จาก dual-identity), empty-state เมื่อ login แล้วว่าง (ไม่โชว์เดโม), format test, README ที่ repo root (homepage) · **GO** (RVW-WPN-011 APPROVE WITH CHANGES · QAR-WPN-012 PASS WITH ADVISORIES · 0 BLOCKER) · **ไม่มี Class B/migration** (AUTH_LINE_* เลิกใช้) · rollback-safe · verify: unit 74/74, e2e 16/16, login Google + LINE OA ใช้งานได้จริง · advisory = dead line branch, พอร์ต line:* เข้าไม่ได้ (ไม่มีข้อมูลจริง) · MAJOR ค้าง = ไม่มี | ปิด root cause auth + ส่งมอบ CR-025 |
| 13 | 2026-12-01 | §6.4 | **ปล่อย CR-024 (ราคาหุ้นไทย SET) ขึ้น production (ล่าสุด d109ae97 · commits 1eaec13+58ea48c)** — ราคาหุ้นไทยสดผ่าน Yahoo `.BK` (keyless, บาทตรง, best-effort+fallback) + README โปรเจกต์ · **GO** (RVW-WPN-010 APPROVE WITH CHANGES · QAR-WPN-011 PASS WITH ADVISORIES · 0 BLOCKER) · **ไม่มี Class B/migration** · rollback-safe · verify สด PTT/KBANK/CPALL · **advisory = Yahoo ToS-gray/endpoint ไม่ทางการ (mitigated: fallback+cache · เจ้าของรับ trade-off)** · MAJOR ค้าง = ไม่มี | ส่งมอบ SET prices + ปิดช่องราคาหุ้นไทย |
| 12 | 2026-11-30 | §6.4 | **ปล่อย CR-023 (เฟส 1+2) ขึ้น production (ล่าสุด 2e7a5b80 · commits 2678e83→fb9dc3b)** — live FX ทุกสกุล, FX-outage guard, DRY, UX ฟอร์มเพิ่ม, เลือกแท็บชีต (gid), แจ้งเตือนครบรอบรายบุคคล (KV), เตรียมบอท rate-limit+memory · **GO** (RVW-WPN-009 APPROVE WITH CHANGES · QAR-WPN-010 PASS WITH ADVISORIES · 0 BLOCKER) · **ไม่มี Class B/migration ใหม่** (KV ผูกแล้ว) · rollback-safe · verify: FX invert ถูก, unit 71/71, e2e 16/16 · advisory = reminder cadence รอ workflow บน main (เรียก rebalance/risk รายเดือน) · MAJOR ค้าง = ไม่มี | ส่งมอบเฟส 1+2 |
| 11 | 2026-11-30 | §6.4 | **ปล่อย CR-022 ขึ้น production (ล่าสุด 22cf4bbb · commits f59ad05→9affc86)** — เงินสด/เงินสำรองฉุกเฉิน = จำนวนเงิน+สกุลเงิน (ไม่มีหน่วย · FX ราคากลาง frankfurter), preview นำเข้าเพิ่ม/อัปเดต, QA automation (gated-API 401 + สะพานสลิป→/add), icon คู่ขึ้น/ลง · **GO** (RVW-WPN-008 APPROVE WITH CHANGES · QAR-WPN-009 PASS WITH ADVISORIES · 0 BLOCKER) · **ไม่มี Class B/migration ใหม่** (คอลัมน์ currency/fx_to_thb มีอยู่แล้ว · frankfurter ไม่ต้อง key) · rollback-safe · verify สด: export ได้ลิงก์, cash edit ฟอร์มถูก, USD cash ×เรตกลาง · advisory = live FX เฉพาะ USD · MAJOR ค้าง = ไม่มี | ส่งมอบ CR-022 (cash currency + QA automation) |
| 10 | 2026-11-29 | §6.4 | **ปล่อย CR-021 rev 01 (idempotent import) ขึ้น production (deploy e41c44db · commit 708de76)** — ปิด MAJOR ของ RVW-WPN-007: import upsert-by-name (มีอยู่แล้ว→อัปเดต, ใหม่→เพิ่ม, ซ้ำในชีต→ข้าม) · **GO** · ไม่มี Class B/migration · rollback-safe · **verified prod:** re-import ชีตเดิม → UI "อัปเดต 29 · เพิ่มใหม่ 0", count Supabase คง 29 (ไม่ซ้ำเป็น 58), updated_at เด้งเป็นเวลา re-import · MAJOR ค้าง = ไม่มีแล้ว (ปิดครบ) | ปิด MAJOR idempotency + ส่งมอบ |
| 09 | 2026-11-29 | §6.4 | **ปล่อย CR-021 ขึ้น production (ล่าสุด 1c9b2d51)** — ทำ Google Sheet import ใช้ได้จริง end-to-end: คืน `prompt:consent` (ได้ refresh_token แก้ Sheets 401 ทั้ง import/export), auto-detect แถวหัวคอลัมน์ (ข้ามแถว title), error 401/403/header ชัด + ปุ่ม re-login, ลบ CSV paste, เปลี่ยนชื่อปุ่ม "ตรวจสอบข้อมูล" · **GO** (RVW-WPN-007 APPROVE WITH CHANGES · QAR-WPN-008 PASS WITH ADVISORIES · 0 BLOCKER) · Class B = Google OAuth config (prompt:consent · ไม่มี secret/migration ใหม่) · **ผลข้างเคียง: consent/unverified โผล่ทุก login จน submit Google verification** · rollback-safe (redeploy ก่อนหน้า · แต่จะกลับไป token ตายใน 1ชม.) · **watch:** import/export 200 (ไม่ 401), สลิป/export ยังทำงาน · ยืนยัน import จริง 29 แถว (source=import) · MAJOR ค้าง = import ไม่ idempotent (นำเข้าซ้ำได้) | ส่งมอบ CR-021 + ทำ Sheet import ให้ใช้ได้จริง |
| 08 | 2026-11-29 | §6.4 | **ปล่อย CR-020 ขึ้น production (ล่าสุด d2fbb2b8)** — QA automation (journey suite 5 เช็ก), แก้ /rebalance 401 console error, แก้ SlipReview↔confirm drift (บังคับ name+qty+assetType ให้ตรง Supabase-only confirm), modal focus-trap/Esc/restore (risk+export), เทส regression slip→portfolio · **GO** (RVW-WPN-006 APPROVE · QAR-WPN-007 PASS WITH ADVISORIES · 0 BLOCKER) · **ไม่มี Class B / ไม่มี migration** · rollback-safe (redeploy deployment ก่อนหน้า) · **watch:** webhook health 200 (configured+staging+canReply), สลิป confirm→Supabase row, /rebalance console สะอาด — เฝ้า 24 ชม. · ลูปสลิปยืนยัน end-to-end บน prod จาก log สด (NVDA row) · ปิด advisory modal focus-trap ที่ค้างจาก QAR-004/005/006 | ส่งมอบ CR-020 + ปิดหนี้ a11y |
