# ทะเบียนเอกสารควบคุม — WealthPlanner

| รายการ | รายละเอียด |
|---|---|
| รหัสโครงการ | WPN |
| เจ้าของโครงการ | TBD — ต้องการ [ชื่อ] |
| ปรับปรุงทะเบียนล่าสุด | 2026-11-24 |

ทะเบียนนี้ต้องปรับปรุงในการแก้ไขครั้งเดียวกับที่สร้างหรือแก้เอกสาร
ทะเบียนที่ตามมาปรับทีหลัง คือทะเบียนที่ผิดในช่วงเวลาระหว่างนั้น

---

## เอกสารที่มีอยู่

| รหัสเอกสาร | ชื่อเอกสาร | ฉบับแก้ไข | สถานะ | ปรับปรุงล่าสุด |
|---|---|---|---|---|
| PRD-WPN-001 | WealthPlanner — ระบบจัดการ Personal Wealth และ Asset Allocation | 00 | ร่าง | 2026-08-22 |
| REQ-WPN-001 | ข้อกำหนดความต้องการและเกณฑ์การยอมรับ — WealthPlanner | 00 | ร่าง | 2026-11-07 |
| SRS-WPN-001 | System Requirements and Design Specification — WealthPlanner | 00 | ร่าง | 2026-08-29 |
| CR-WPN-001 | Change request — data_location ไฮบริด + auth | 00 | อนุมัติแล้ว | 2026-08-29 |
| CR-WPN-002 | Change request — เพิ่มฟีเจอร์ F009 Slip-to-Ledger (LINE → เว็บ → Drive) | 00 | อนุมัติแล้ว | 2026-11-07 |
| CR-WPN-003 | Change request — เพิ่ม OCR auto-fill ให้ F009 (Tesseract.js) + Drive→R2 ลิงก์ + หัว/คอลัมน์ชีต | 00 | อนุมัติแล้ว | 2026-11-18 |
| CR-WPN-004 | Change request — เชื่อมสลิป (F009) เข้าพอร์ต (F001/F002) | 00 | อนุมัติแล้ว | 2026-11-18 |
| CR-WPN-005 | Change request — LINE ตอบ 2 จังหวะ (สรุปยอด + ปุ่มดูพอร์ต/ดูชีต) | 00 | อนุมัติแล้ว | 2026-11-18 |
| CR-WPN-006 | Change request — ชั้นข้อมูลพอร์ตจริง (Supabase) สำหรับ F001/F002 | 00 | อนุมัติแล้ว | 2026-11-18 |
| CR-WPN-007 | Change request — ยืนยันเข้าพอร์ตผ่านการ์ด LINE (confirm/cancel → success) | 00 | อนุมัติแล้ว | 2026-11-18 |
| CR-WPN-008 | Change request — ขยายระบบให้เทียบเท่าชีตพอร์ตจริง (เฟส 1–3: ราคาปัจจุบัน/P&L, taxonomy+tax bucket, import Sheet) | 00 | อนุมัติแล้ว | 2026-11-18 |
| CR-WPN-009 | Change request — ปรับโครงนำทาง (IA): /assets + /activity, ย้าย Rebalance/Import เข้า Profile, หน้าตั้งค่าใช้งานจริง, ย้าย logout, เรียงความเสี่ยง, เป้าหมายตรงชีต | 00 | อนุมัติแล้ว | 2026-11-21 |
| CR-WPN-010 | Change request — แก้ไข/ลบสินทรัพย์ + หน้าสินทรัพย์ accordion + F009 KV-free + Option B (สลิปไม่พึ่ง Google) + ส่งออกรายงาน Sheet | 00 | อนุมัติแล้ว | 2026-11-23 |
| CR-WPN-011 | Change request — กราฟการเติบโตของพอร์ต (ไฮบริด) + เปลี่ยนชื่อแบรนด์ WealthPlanner + โลโก้ login ใหม่ + ลดหน้าเตือน Google | 01 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-012 | Change request — เก็บความเสี่ยง + เป้าหมาย allocation ขึ้น Supabase (user_prefs) + เป้าหมายปรับตามความเสี่ยง | 01 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-013 | Change request — หน้านโยบายความเป็นส่วนตัว (/privacy) + Google Limited Use disclosure | 00 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-014 | Change request — ราคา/อัตราแลกเปลี่ยนสด (USD/THB dual-FX + คริปโต CoinGecko + หุ้น ตปท. Finnhub) | 00 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-015 | Change request — ปรับ UX/ดีไซน์ (แก้ฟอร์ม, .icon-btn, topbar) + SSO-only + แบบประเมินหน้าแยก + risk onboarding | 00 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-016 | Change request — rebalance อ่านพอร์ตจริง + ฟิลด์ symbol/ticker ต่อรายการ (ปิด 2 MAJOR จาก RVW-003/QAR-004) | 00 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-017 | Change request — หน้าข้อกำหนดการใช้งาน (/terms) + ลิงก์จาก login | 00 | อนุมัติแล้ว | 2026-11-24 |
| CR-WPN-018 | Change request — LINE OA เป็นผู้ช่วย (สรุปพอร์ต text/Flex + เชื่อมบัญชี OA + ข้อสังเกต + แจ้งเตือน push) | 01 | อนุมัติแล้ว | 2026-11-28 |
| CR-WPN-019 | Change request — บอทคุยอิสระใน LINE ด้วย Claude API (key-gated · ตอบจากพอร์ตจริง + disclaimer) | 00 | อนุมัติแล้ว | 2026-11-29 |
| TST-WPN-001 | Test cases + traceability matrix — WealthPlanner | 00 | ร่าง | 2026-08-29 |
| DSN-WPN-001 | ระบบออกแบบและข้อกำหนดหน้าจอ (Neon Dark) — WealthPlanner | 00 | ร่าง | 2026-08-31 |
| QAR-WPN-001 | รายงานการประกันคุณภาพ (F001–F006) — WealthPlanner | 00 | ร่าง | 2026-09-19 |
| RVW-WPN-001 | รายงานผลการทบทวนโค้ด — รอบ IA restructure (CR-WPN-009) | 00 | อนุมัติแล้ว | 2026-11-21 |
| QAR-WPN-002 | รายงานการประกันคุณภาพ — รอบ IA restructure (CR-WPN-009) | 01 | อนุมัติแล้ว | 2026-11-21 |
| RVW-WPN-002 | รายงานผลการทบทวนโค้ด — รอบกราฟการเติบโต + rebrand (CR-WPN-011) | 00 | อนุมัติแล้ว | 2026-11-24 |
| QAR-WPN-003 | รายงานการประกันคุณภาพ — รอบกราฟการเติบโต + rebrand (CR-WPN-011) | 00 | อนุมัติแล้ว | 2026-11-24 |
| RVW-WPN-003 | รายงานผลการทบทวนโค้ด — รอบ CR-010/012/013/014/015 | 00 | อนุมัติแล้ว | 2026-11-24 |
| QAR-WPN-004 | รายงานการประกันคุณภาพ — รอบ CR-010/012/013/014/015 | 00 | อนุมัติแล้ว | 2026-11-24 |
| RVW-WPN-004 | รายงานผลการทบทวนโค้ด — รอบ CR-016/017/018 | 00 | อนุมัติแล้ว | 2026-11-28 |
| QAR-WPN-005 | รายงานการประกันคุณภาพ — รอบ CR-016/017/018 | 00 | อนุมัติแล้ว | 2026-11-28 |
| RVW-WPN-005 | รายงานผลการทบทวนโค้ด — รอบ CR-019 + polish C/D/F | 00 | อนุมัติแล้ว | 2026-11-29 |
| QAR-WPN-006 | รายงานการประกันคุณภาพ — รอบ CR-019 + polish C/D/F | 00 | อนุมัติแล้ว | 2026-11-29 |
| REL-WPN-001 | บันทึกการปล่อยของและแผนถอยกลับ — Cloudflare Pages (production) | 07 | อนุมัติแล้ว | 2026-11-29 |

สถานะที่ใช้ได้ — `ร่าง` · `รอทบทวน` · `อนุมัติแล้ว` · `ยกเลิก`

---

## ลำดับชั้นของเอกสาร

`PRD-WPN-001` เป็นเอกสารหลักของระยะข้อกำหนด เอกสารประกอบทุกฉบับอ้างรหัสข้อกำหนด
จากเอกสารหลัก **รหัสในเอกสารประกอบต้องตรงกับเอกสารหลักเสมอ** หากแก้รหัสในเอกสารหลัก
ให้ปรับเอกสารประกอบทั้งหมดในคราวเดียวกัน — วิธีกวาดหาข้อความตกค้างอยู่ใน
skill `document-control`

`SRS-WPN-001` เป็นทางเข้าของระยะวิเคราะห์ และรวบรวมเนื้อหาจาก `ARC` `DM` `NAV`
`TST` เข้าด้วยกัน

---

## คำขอเปลี่ยนแปลงที่ยังไม่ได้ข้อยุติ

| รหัส | เรื่อง | ผู้ขอ | วันที่ | สถานะ |
|---|---|---|---|---|
| — | ยังไม่มี | — | — | — |

---

## บันทึกการสร้างเอกสาร

| วันที่ | รหัสเอกสาร | การกระทำ | หมายเหตุ |
|---|---|---|---|
| 2026-08-22 | PRD-WPN-001 | สร้าง | ร่างแรกจาก product-owner |
| 2026-08-22 | REQ-WPN-001 | สร้าง | แตก user story + AC จาก PRD ข้อ 7 |
| 2026-08-22 | SRS-WPN-001 | สร้าง | data model + ADR-001 + behaviour + traceability |
| 2026-08-22 | CR-WPN-001 | สร้าง+อนุมัติ | ปิด C1/B2 → PRD ปรับ data_location + auth |
| 2026-08-22 | TST-WPN-001 | สร้าง | test cases 43 + traceability (AC 36/36) |
| 2026-08-29 | TST-WPN-001 · SRS-WPN-001 | แก้ไข (ร่าง) | audit: แก้ยอด test case 38 → 43 ให้ตรงจำนวนจริง ทั้ง TST §4/§7, SRS §9, README (AC 36/36 ไม่เปลี่ยน) |
| 2026-08-29 | REQ · SRS · TST · CR · REGISTER | แก้ไข (cosmetic) | audit cleanup: F003 renumber AC-E05/E06→E04/E05 (REQ/SRS/TST), CR section §5/§6→§4/§5, ลบ typo "DAY" ในลำดับชั้น · ไม่กระทบ logic/traceability/AC 36 |
| 2026-08-29 | SRS-WPN-001 · project.yml | แก้ไข (ร่าง) | ปิด B3: เจ้าของเลือก stack = Next.js + Supabase (Postgres) · เพิ่ม definition_of_done (ข้อเสนอ commander) · owner คงเป็น TBD ตามเจ้าของ |
| 2026-08-29 | DSN-WPN-001 | สร้าง | เริ่ม stage design — tokens (Neon Dark: พื้น #0E0A1C การ์ด #181330) + components ทุก state + screens 5 state + contrast วัดจริง (AA) + traceability F001–F007 · เจ้าของเลือกพาเลตต์+ฟอนต์ IBM Plex Sans Thai |
| 2026-08-31 | DSN-WPN-001 | แก้ไข (ร่าง) | sync DSN ให้ตรง code/component ที่ build — warn #C9A227, muted #A79FC0 (+muted-2/ink), radius 18/26 (design↔code drift ปิด) |
| 2026-11-07 | CR-WPN-002 | สร้าง+อนุมัติ | เปิดคำขอเพิ่ม F009 Slip-to-Ledger (LINE Messaging API → ยืนยันบนเว็บ → ซิงค์ Drive/Sheets ของผู้ใช้) · ตัดสิน staging = Cloudflare KV+R2 · ระบุ Class B (LINE OA, Google OAuth, KV/R2, deploy) |
| 2026-11-07 | REQ-WPN-001 | แก้ไข (ร่าง) | เพิ่ม F009 + AC (01–05, E01–E05) ตาม CR-WPN-002 · เพิ่ม dependencies + open issues · coverage เพิ่มหมวด "เพิ่มเติม" 1/1 |
| 2026-11-18 | CR-WPN-003 | สร้าง+อนุมัติ | เปิดคำขอ OCR auto-fill ให้ F009 ด้วย Claude vision (claude-opus-4-8) · ปรับ F009 AC-03 ให้ระบบเติมฟอร์มก่อนผู้ใช้ยืนยัน · Class B = ANTHROPIC_API_KEY |
| 2026-11-18 | CR-WPN-003 | แก้ไข (CR-04/05) | เปลี่ยน OCR เป็น Tesseract.js (ฟรี, client-side, ลบโค้ด Claude/ANTHROPIC_API_KEY) · เลิกอัปรูปขึ้น Drive → เก็บ R2 + ลิงก์ในเซลล์ · เพิ่มหัวคอลัมน์ไทย + คอลัมน์ หมวดหมู่สินทรัพย์/ช่องทาง (9 คอลัมน์) · ไม่มี Class B |
| 2026-11-18 | CR-WPN-004 | สร้าง+อนุมัติ | เปิดคำขอเชื่อมสลิป (F009) เข้าพอร์ต (F001/F002) · ตัดสิน: สลิปเติมฟอร์ม F001 ล่วงหน้าผ่าน URL query + เก็บ mock ไปก่อน (persistence รอ Supabase/Class B) · auto คำนวณต้นทุน/หน่วย · ไม่มี Class B |
| 2026-11-18 | CR-WPN-005 | สร้าง+อนุมัติ | เปิดคำขอ LINE ตอบ 2 จังหวะ: reply "ได้รับสลิป"+ปุ่ม → push "สรุปยอด ฿X"+ปุ่มดูพอร์ต/ดูชีต หลังยืนยัน · ตัดสิน push หลังยืนยัน (เลี่ยง OCR เซิร์ฟเวอร์เสียเงิน) · push เฉพาะเมื่อมี claim.u · ไม่มี Class B เพิ่ม |
| 2026-11-18 | CR-WPN-006 | สร้าง+อนุมัติ | เปิดคำขอ wire Supabase เป็นชั้นข้อมูลพอร์ตจริง (ตาราง holdings) · อ่านหน้า / + เขียนผ่าน /api/holdings · PostgREST+service_role (server-only) · user_key จาก session · graceful fallback เดโม · Class B = Supabase creds + รัน docs/supabase-holdings.sql |
| 2026-11-18 | CR-WPN-007 | สร้าง+อนุมัติ | เปิดคำขอยืนยันเข้าพอร์ตผ่านการ์ด LINE: /add (สลิป) → stage KV + push การ์ดคอนเฟิร์ม/ยกเลิก (postback) → webhook postback บันทึก Supabase → การ์ดสำเร็จ+ปุ่มดูพอร์ต · อธิบายข้อจำกัด เงิน(OCR)/หน่วย(ไม่มีบนสลิป) · ไม่มี Class B เพิ่ม |
| 2026-11-18 | CR-WPN-007 | แก้ไข | รวมเป็นฟอร์มเดียว (ชื่อ/จำนวนหน่วยใน SlipReview) → เวอร์ชันสุดท้าย บันทึกเข้าพอร์ตทันที (ตัดขั้นกดคอนเฟิร์มในการ์ด ตามที่เจ้าของขอ) + push การ์ดสำเร็จ |
| 2026-11-18 | CR-WPN-008 | สร้าง+อนุมัติ | เปิดคำขอขยายระบบเทียบชีตพอร์ตจริง (เฟส 1–3) · เฟส1 ราคาปัจจุบัน→P&L+note · เฟส2 taxonomy+หมวด+tax bucket · เฟส3 import Google Sheet · เฟส4 (price/FX live)=backlog · Class B = Supabase creds + รัน migration |
| 2026-11-21 | CR-WPN-008 | แก้ไข (build) | ปรับ taxonomy ตามชีตจริง: หมวดใหญ่ 7 (รวมครอบครัว→ฉุกเฉิน, ตัดประกันออกจากหมวด) · ETF/SSF/RMF = ประเภทย่อยใต้หุ้น (import จับ sub-type ขึ้นต้น) · / และ /rebalance group ตามหมวด 7 |
| 2026-11-20 | — (build F007) | สร้าง (code) | F007 Risk MVP: แบบประเมิน Suitability 10 ข้อ (ร่างตามแนว กลต., เกณฑ์ 5 ระดับ) ที่ /profile · เก็บ localStorage · การ์ดความเสี่ยงในพอร์ต · ยังไม่มีเอกสาร CR แยก (อยู่ภายใต้ REQ F007 เดิม + project.yml progress) |
| 2026-11-21 | CR-WPN-009 | สร้าง+อนุมัติ | เปิดคำขอปรับโครงนำทาง (IA): แยก /assets (รายการสินทรัพย์) ออกจากหน้าแรก (=ภาพรวม), เพิ่ม /activity (รายการล่าสุด จัดกลุ่มตามวัน + ป้ายซื้อ/ขาย/สับเปลี่ยน), bottom nav ใหม่ (พอร์ต/สินทรัพย์/เพิ่ม/ล่าสุด/โปรไฟล์) + ย้าย Rebalance/Import เข้าการ์ด Profile, หน้าตั้งค่าใช้งานจริง 4 หน้า (account/notifications/drive/privacy), ย้าย logout ไปการ์ด Profile จุดเดียว, เรียงหมวดตามความเสี่ยง + คืนแถบ "ทั้งหมด", CATEGORY_TARGETS ตรงแท็บ Targets ในชีต · ไม่มี Class B เพิ่ม · migration note/category/tax_bucket รันแล้ว (ปลดบล็อกสุดท้าย CR-WPN-008) |
| 2026-11-21 | — (build) | สร้าง (code) | สร้างตาม CR-WPN-009: /assets, /activity, /profile/{account,notifications,drive,privacy}, portfolioData.loadAssets, categoryRiskRank, LogoutButton label variant · tsc สะอาด · commits a52c74f/192dbfa/fd208e7 push แล้ว |
| 2026-11-21 | RVW-WPN-001 | สร้าง+อนุมัติ | ทบทวนโค้ดรอบ CR-WPN-009 (27 ไฟล์) · 1 MAJOR (ขาดเทส categoryRiskRank/CATEGORY_TARGETS) + 4 MINOR → แก้ MAJOR (เพิ่ม 2 เทส, 54/54 ผ่าน) + reuse (ดึง Toggle รวมเป็น Toggle.tsx) → APPROVE · เหลือ 3 MINOR รับทราบ/เลื่อน/ส่ง QA (privacy mask hero-only) |
| 2026-11-21 | QAR-WPN-002 | สร้าง+อนุมัติ | QA รอบ CR-WPN-009 (functional/visual/a11y, static) · Verdict PASS WITH ADVISORIES · 0 BLOCKER, 2 MAJOR (ซ่อนเงินปิดแค่ hero หน้าแรก · token drift hardcode สีแทน var(--gain)/--loss), 4 MINOR · a11y โครงสร้างผ่าน · gap: ยังไม่รัน axe/Playwright + browsers=TBD |
| 2026-11-21 | QAR-WPN-002 | แก้ไข (rev 01) | ปิด 2 MAJOR: (1) `<Amount>` ซ่อนยอดทุกหน้า (home/assets/activity/legend) sync สดผ่าน event wp-privacy (2) token drift → เพิ่ม --info/--line + color-mix, แทน hardcode สีหมด · เหลือเฉพาะ MINOR · tsc สะอาด, 54/54 |
| 2026-11-21 | REL-WPN-001 | สร้าง+อนุมัติ | release record แรก · GO WITH CONDITIONS สำหรับ preview Cloudflare Pages (commit 0c6640a) · next-on-pages build ผ่าน (22s) · release.* ใน project.yml เติมครบ · runbook docs/deploy-cloudflare.md · ข้อแม้ = provisioning (login/KV/R2/secrets) + ซ้อม rollback + ยังไม่ promote prod จนตั้ง OAuth/LINE console |
| 2026-11-22 | REL-WPN-001 | แก้ไข (rev 01) | Deploy preview สำเร็จ — live ที่ preview.wealthplaner.pages.dev · ตั้ง 9 secrets + AUTH_TRUST_HOST · upgrade next-on-pages 1.13.10→1.13.16 (แก้บั๊ก index route `/`→404) · ปิด KV/R2 binding (free ไม่ใช้บัตร) · middleware matcher แคบลง · ทุกหน้าเรนเดอร์ |
| 2026-11-22 | REL-WPN-001 | แก้ไข (rev 02) | Production live ที่ wealthplaner.pages.dev — แก้ auth 500 (secrets ผูก production branch feature/F008-login-sso + trustHost:true) · login LINE/Google ใช้งานจริง |
| 2026-11-23 | CR-WPN-010 | สร้าง+อนุมัติ | เปิดคำขอ: แก้ไข/ลบสินทรัพย์ (+activity ป้าย "แก้ไข"), หน้าสินทรัพย์ accordion/กล่องแยก/% align, F009 staging ฟรี (KV แทน R2), Option B สลิป→พอร์ตไม่พึ่ง Google, ส่งออกรายงาน Google Sheet (สรุป+log รายเดือน) · Class B = migration updated_at |
| 2026-11-23 | — (build) | สร้าง (code) | ตาม CR-WPN-010: updateHolding/deleteHolding + PATCH/DELETE /api/holdings + AssetList edit/delete, slipStore KV-only, /api/slips/confirm ไม่พึ่ง Google, sheetExport + /api/export/sheet + ExportSheetButton · tsc สะอาด, 56 เทส · commits 5ad42c6/09af518/3ad56e4/0e63261 push+deploy |
| 2026-11-23 | REL-WPN-001 | แก้ไข (rev 03) | deploy CR-WPN-010 ขึ้น production (0e63261) · ยังค้าง: รัน migration updated_at |
| 2026-11-24 | CR-WPN-011 | สร้าง+อนุมัติ | เปิดคำขอ: กราฟการเติบโตของพอร์ต (ไฮบริด ต้นทุนสะสม+snapshot มูลค่าจริง), เปลี่ยนชื่อแบรนด์ WealthPlanner (ตรงกับ Google consent), โลโก้ login ใหม่ (W), ลดหน้าเตือน Google (prompt consent ครั้งแรกครั้งเดียว) · Class B = migration portfolio_snapshots |
| 2026-11-24 | — (build) | สร้าง (code) | ตาม CR-WPN-011: GrowthChart (inline SVG) + buildGrowthSeries (pure, +test) + portfolio_snapshots (recordSnapshot/listSnapshots, upsert รายวัน) · rename WealthPlanner ทุก user-facing + ชื่อชีต · public/brand-w.png หน้า login · เอา prompt:'consent' ออกจาก auth.ts · tsc สะอาด, 10/10+2/2 เทส · commits b38df7b/2a86891/9451142 push+deploy |
| 2026-11-24 | — (migration) | รันแล้ว (prod) | รัน migration ทั้งสองใน Supabase: holdings.updated_at + portfolio_snapshots · ยืนยัน HTTP 200 ผ่าน PostgREST · ปิด Class B ของ CR-WPN-010 (updated_at) + CR-WPN-011 (snapshots) |
| 2026-11-24 | RVW-WPN-002 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-WPN-011 (buildGrowthSeries/GrowthChart/snapshot layer, rename, auth prompt) · **APPROVE** · 0 BLOCKER/MAJOR · 5 MINOR (DRY compact(), TZ nuance, snapshot-sort invariant, recordSnapshot await, auth refresh trade-off) → backlog |
| 2026-11-24 | QAR-WPN-003 | สร้าง+อนุมัติ | QA CR-WPN-011 (functional/visual/a11y, static) · **PASS WITH ADVISORIES** · 0 BLOCKER/MAJOR · token ใช้ var ครบ (เลี่ยง --line เขียว LINE) · advisories: ตาราง a11y ที่เคารพ privacy, duplicate-sheet หลัง rename, ยังไม่รัน axe/Playwright · migration ยืนยัน 200 |
| 2026-11-24 | REL-WPN-001 | แก้ไข (rev 04) | ปล่อย CR-WPN-011 ขึ้น production (deploy e73419d1 / code 9451142): กราฟการเติบโต, rename WealthPlanner, โลโก้ login, auth prompt · **GO** (RVW-002 APPROVE + QAR-003 PASS) · **ปิดเงื่อนไข migration ทั้งหมด** (updated_at + portfolio_snapshots รันแล้ว ยืนยัน 200) · rollback-safe เพราะ migration additive |
| 2026-11-24 | CR-WPN-012 | สร้าง+อนุมัติ | เปิดคำขอ: เก็บความเสี่ยง (F007) + เป้าหมาย allocation (F006) ขึ้น Supabase `user_prefs` → sync ข้ามเครื่อง + แก้เป้าหมายเองได้ถาวร · Class B = migration user_prefs |
| 2026-11-24 | — (build) | สร้าง (code) | ตาม CR-WPN-012: ตาราง user_prefs + /api/prefs (GET/PATCH) + getPrefs/savePrefs · RiskAssessment/RiskStat seed+เขียน server · home target tab อ่าน prefs.targets · /rebalance โหลด+ปุ่มบันทึกเป้าหมาย · best-effort fallback · tsc สะอาด, 57 เทส · deploy 2bb6f989 · commit 6c786d0 |
| 2026-11-24 | — (migration) | รันแล้ว (prod) | รัน migration `user_prefs` ใน Supabase · ยืนยัน read HTTP 200 + upsert 201 (ลบ row ทดสอบแล้ว) · ปิด Class B ของ CR-WPN-012 |
| 2026-11-24 | CR-WPN-012 | แก้ไข (rev 01) | เพิ่ม CR-31: target allocation ปรับตามระดับความเสี่ยง (RISK_TARGETS 5 ชุด รวม 100% + targetsForRisk) · ลำดับ ค่าที่ตั้งเอง>โมเดลความเสี่ยง>โมเดลกลาง · ปุ่ม "ใช้สัดส่วนแนะนำ" + disclaimer ที่ /rebalance · tsc สะอาด, 58 เทส · deploy 04e352af · commit 60e467c · ไม่มี Class B เพิ่ม |
| 2026-11-24 | CR-WPN-011 | แก้ไข (rev 01) | ปิด backlog กราฟ (ข้อ 8): GrowthChart client — แตะ/ลากดูค่าต่อเดือน (crosshair+tooltip มาสก์ privacy) + ปุ่มสลับปี (series ต่อปี ≤6) · pill %เฉพาะปีปัจจุบัน · tsc สะอาด · deploy 863270a3 · commit 3ed3484 · ไม่มี Class B |
| 2026-11-24 | CR-WPN-013 | สร้าง+อนุมัติ | เปิดคำขอ+สร้าง (ข้อ 9): หน้า /privacy สาธารณะ อิงการทำงานจริง 9 หัวข้อ + Google API Limited Use disclosure (จำเป็นต่อ OAuth verification) + ลิงก์จาก footer login · ไม่อยู่ใน middleware · smoke 200 · deploy d7456fa4 · commit 9f63e90 · ไม่มี Class B |
| 2026-11-24 | CR-WPN-014 | สร้าง+อนุมัติ | เปิดคำขอ+สร้าง (ข้อ 10): ราคา/เรตสด — USD/THB (frankfurter.dev, dual-FX: มูลค่าเรตสด/ต้นทุนเรตเดิม) + คริปโต (CoinGecko, curated map) + โครงหุ้น ตปท. (Finnhub, FINNHUB_API_KEY-gated no-op) · prices.ts best-effort · เดโม/ล็อกเอาต์ไม่ยิง API · tsc สะอาด, 59 เทส (เพิ่ม dual-FX) · deploy f59e276d · commit 2b86be9 · ไม่มี Class B |
| 2026-11-24 | CR-WPN-015 | สร้าง+อนุมัติ | เปิดคำขอ+สร้าง: UX/ดีไซน์ — แก้ฟอร์ม (dropdown chevron, date overflow/ชิดซ้าย, .note flex→block), SSO-only login (ตัด email/สมัคร stub), แบบประเมินเป็นหน้าแยก /profile/risk (+modal unsaved +toast), risk onboarding (CTA/RiskStat/คืนค่าแนะนำ), `.icon-btn` ปุ่มกลม consistency + topbar gap · ไม่มี Class B · commits 70656be→4382872 |
| 2026-11-24 | RVW-WPN-003 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-010/012/013/014/015 (งานที่ยังไม่เคย gate) · **APPROVE WITH CHANGES** · 0 BLOCKER · 2 MAJOR (rebalance ใช้ mock → 4.1, เดา symbol ราคาจากชื่อ → 4.2) + MINOR (DRY compact, recordSnapshot await, dead CSS) → backlog · tsc สะอาด, 59 เทส |
| 2026-11-24 | QAR-WPN-004 | สร้าง+อนุมัติ | QA CR-010/012/013/014/015 (functional/visual/a11y, static) · **PASS WITH ADVISORIES** · 0 BLOCKER · 1 MAJOR (rebalance mock) + MINOR (modal ไม่ focus-trap/Esc, chart a11y alt, ยังไม่รัน axe) · visual ผ่าน (.icon-btn/topbar/chevron/date/.note) |
| 2026-11-24 | REL-WPN-001 | แก้ไข (rev 05) | ปล่อย CR-012/013/014/015 ขึ้น production (ล่าสุด cd9b8bd9) · **GO** (RVW-003 + QAR-004) · migration รอบนี้มีแค่ user_prefs (รัน+ยืนยันแล้ว) · rollback-safe (additive) · MAJOR ค้าง = rebalance mock (4.1) |
| 2026-11-24 | CR-WPN-016 | สร้าง+อนุมัติ | ปิด 2 MAJOR จาก gate: (4.1) /rebalance อ่านพอร์ตจริง — server+RebalanceForm, 7 หมวด union, demo notice (commit 120a1d1) · (4.2) ฟิลด์ symbol/ticker ต่อรายการ (AssetDraft/DisplayAsset/holdings+insert/update/patch, ฟอร์มเพิ่ม+แก้, applyLivePrices ใช้ symbol ก่อนเดาชื่อ) · Class B = migration holdings.symbol (รัน+ยืนยัน read200/insert201) · tsc สะอาด, 59 เทส · deploy 581ea0bb · commit a77eb30 |
| 2026-11-24 | CR-WPN-017 | สร้าง+อนุมัติ | เปิดคำขอ+สร้าง (ข้อ 4.3): หน้า /terms สาธารณะ 10 หัวข้อ — ไม่ใช่คำแนะนำการลงทุน + as-is + ข้อจำกัดความรับผิด + ลิงก์จาก footer login (เดิม #) · smoke 200 · deploy 1e90d0ed · ไม่มี Class B |
| 2026-11-24 | — (build) | สร้าง (code) | 4.4 polish (ต่อ CR-014/016): ธง "● สด" บนรายการที่ได้ราคาสด (priceLive) ที่ /assets · ปุ่ม "ปรับให้ครบ 100%" (normalize สัดส่วน) ที่ /rebalance · ราคาทองสด deferred (ไม่มีแหล่งฟรี ToS ชัด เหมือน SET) · tsc สะอาด, 59 เทส · deploy 8f65d053 · commit 300bb82 · ไม่มี Class B |
| 2026-11-28 | CR-WPN-018 | สร้าง+อนุมัติ | Batch 5: LINE OA ผู้ช่วย — (5.1) webhook "สรุปพอร์ต"→reply สรุปจริง · (5.1b) เชื่อมบัญชี OA (KV oa:* map messaging↔portfolio key, /line/link) ข้ามปัญหา userId ต่าง provider · (5.2) rich menu "สรุปพอร์ต" message action · (5.3) ข้อสังเกต rule-based + disclaimer · (5.4) การ์ด Flex · (5.5) /api/cron/push + pushLineFlex + GitHub Actions รายสัปดาห์ (บน main) · Class B = KV oa:* + CRON_SECRET (ตั้งแล้ว) · tsc สะอาด, 64 เทส · push จริง links=1/pushed=1 · commits 673b3ab→dab64fe |
| 2026-11-28 | CR-WPN-018 | แก้ไข (rev 01) | CR-49: แจ้งเตือนเป็นรอบปฏิทินตายตัว — /api/cron/push?type=monthly|rebalance|risk (ต้นเดือน/6เดือน/ปี) + workflow 3 cron (map github.event.schedule→type, บน main) · ทดสอบครบ 3 type pushed=1 · deploy 2ba2f0e5 · commits 7a26664 + main 2c4c6bc |
| 2026-11-28 | RVW-WPN-004 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-016/017/018 · **APPROVE WITH CHANGES** · 0 BLOCKER · 1 MAJOR (LINE สรุป/push ใช้ราคาที่เก็บ ไม่ apply live prices เหมือนเว็บ) + MINOR (DRY targets-map, CRON_SECRET ใน query, email ฮาร์ดโค้ด) → backlog · tsc สะอาด, 64 เทส |
| 2026-11-28 | QAR-WPN-005 | สร้าง+อนุมัติ | QA CR-016/017/018 (functional/visual/a11y, static + ทดสอบ LINE จริง) · **PASS WITH ADVISORIES** · 0 BLOCKER · 1 MAJOR (LINE ราคาไม่สด) + MINOR (สลิปไม่มี ticker, modal focus-trap, ยังไม่รัน axe) |
| 2026-11-28 | REL-WPN-001 | แก้ไข (rev 06) | ปล่อย CR-016/017/018 ขึ้น prod: rebalance พอร์ตจริง+ticker, /terms, LINE OA ผู้ช่วย · **GO** (RVW-004 + QAR-005) · Class B: holdings.symbol(รัน) + KV oa:* + CRON_SECRET(ตั้งแล้ว) + rich menu 3 ช่อง · rollback-safe · MAJOR ค้าง = LINE ราคาไม่สด |
| 2026-11-29 | — (QA/a11y) | รัน + แก้ | หมวด D: ตั้ง Playwright + @axe-core → สแกน WCAG 2.2 AA 7 หน้าสาธารณะ/เดโม (/login,/privacy,/terms,/,/assets,/activity,/rebalance) · เจอ 1 serious = color-contrast ป้าย nav active (#564CF8 บน #181330 = 3.22) → แก้เป็น --brand-light #A78BFA (6.5:1) · re-run **7/7 ผ่าน 0 serious** · ปิด gap "ยังไม่รัน axe" จาก QAR-005 + browsers TBD ใน project.yml · script `npm run test:a11y` · commit —— |
| 2026-11-29 | — (QA/a11y) | ขยาย | หมวด D ต่อ: ขยาย axe ครอบฟอร์ม /add + /import (9 หน้า · ผ่านหมด 0 serious) · เพิ่ม a11y ให้กราฟการเติบโต (aria-label แนวโน้ม% + <desc> เชิงคุณภาพ ไม่เผย ฿ เคารพ privacy) · visual-regression + axe หน้า login-gated = เลื่อน (baseline เปราะผูก env / ต้อง OAuth) · deploy b5438a90 |
| 2026-11-29 | — (cosmetic) | กวาดชื่อ | หมวด F: กวาด "WealthPlaner"→"WealthPlanner" (W ใหญ่) ทั่วเอกสาร+คอมเมนต์โค้ด (54 ไฟล์) — cosmetic/spelling ไม่ใช่ substantive (ไม่ bump rev เอกสาร) · โดเมน `wealthplaner.pages.dev` + ชื่อโปรเจกต์ Cloudflare/npm `wealthplaner` (lowercase) คงไว้ · tsc สะอาด, 63 เทส · branch strategy: prod ผูก Cloudflare production branch = feature/F008-login-sso (ตั้งใจ · main เก็บเฉพาะ GitHub Actions workflow) — ไม่ restructure (เสี่ยง/ไม่คุ้ม) |
| 2026-11-29 | CR-WPN-019 | สร้าง+อนุมัติ | Batch 5.6: บอทคุยอิสระใน LINE — lineBot.ts askPortfolioBot (Anthropic Messages API, raw HTTP edge, claude-opus-4-8 default) ตอบจากพอร์ตจริง (ราคาสด) · key-gated ANTHROPIC_API_KEY (ไม่ตั้ง=help เดิม) · system prompt กันคำแนะนำซื้อ/ขาย + disclaimer ทุกคำตอบ · tsc สะอาด, 63 เทส · deploy ec5aa790 · commit 9c78b46 |
| 2026-11-29 | — (content) | เพิ่ม disclaimer | เพิ่มคำเตือนความเสี่ยงคริปโต: callout เต็มใน /terms (หลัง "ไม่ใช่คำแนะนำการลงทุน" — ผันผวนสูง/อาจสูญเสียทั้งหมด/ไม่รับประกัน/ลงทุนเท่าที่รับได้) + หมายเหตุย่อใน /privacy ชี้ไป terms · ต่อ CR-013/017 · tsc สะอาด · axe /terms+/privacy ผ่าน 0 serious · deploy 4f8f90af |
| 2026-11-29 | RVW-WPN-005 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-019 + Batch C/D/F + crypto disclaimer · **APPROVE** · 0 BLOCKER/MAJOR (ปิด MAJOR RVW-004 ด้วย C.1 LINE ราคาสด) · minor = bot rate-limit/memory, portfolioData import, modal focus-trap บางส่วน |
| 2026-11-29 | QAR-WPN-006 | สร้าง+อนุมัติ | QA CR-019 + C/D/F · **PASS WITH ADVISORIES** · 0 BLOCKER · **a11y ผ่าน axe จริง 9/9 0 serious** (ปิด gap QAR-003/004/005) · advisory = บอทรอ key/ทดสอบ live, rate-limit, modal focus-trap |
| 2026-11-29 | REL-WPN-001 | แก้ไข (rev 07) | ปล่อย CR-019 + polish C/D/F ขึ้น prod (6210925) · **GO** (RVW-005 + QAR-006 · a11y axe 9/9) · Class B = ANTHROPIC_API_KEY (ออปชัน) · ไม่มี migration · บอทรอ activate (key) |
| 2026-11-29 | CR-WPN-020 | สร้าง+อนุมัติ | QA automation + แก้ความไม่สอดคล้องที่เจอ: (51) ชุดทดสอบ journey/consistency `e2e/journey.spec.ts` 5 เช็ก (หน้าสาธารณะ/gated redirect/ลิงก์ภายใน/ลูปสลิป webhook+ลายเซ็น/nav-CTA) + แยก npm script · (52) แก้ /rebalance 401 console error ตอนไม่ล็อกอิน (ส่ง loggedIn กั้น fetch prefs) · (53) แก้ SlipReview↔confirm drift — confirm (CR-010) เขียน Supabase only+บังคับ name/type/qty แต่ UI เฟรม optional → บังคับฝั่ง client ให้ตรง + แก้ถ้อยคำ (ลงชีต→เข้าพอร์ต) + การ์ด LINE "ไม่ auto-save" · (54) a11y modal focus-trap/Esc/restore (RiskForm+ExportSheetButton) ปิด advisory QAR-004/005/006 · (55) เทส regression slip→portfolio · ไม่มี Class B/migration · tsc สะอาด, unit 65/65, e2e 14/14 (axe 9/9 0 serious + journey 5) · commits 507f06e→00a4dc5, deploy d2fbb2b8 |
| 2026-11-29 | RVW-WPN-006 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-020 · **APPROVE** · 0 BLOCKER/MAJOR · minor = focus-trap ซ้ำ 2 จุด (ควรแยก hook เมื่อมี modal ที่3), type cast addedToPortfolio ตกค้าง, journey ผูก baseURL=prod (ตั้งใจ) |
| 2026-11-29 | QAR-WPN-007 | สร้าง+อนุมัติ | QA CR-020 · **PASS WITH ADVISORIES** · 0 BLOCKER · ปิด advisory modal focus-trap (QAR-004/005/006) · ลูปสลิปยืนยัน end-to-end บน prod จาก log สด (NVDA row) · unit 65/65, e2e 14/14 (axe 9/9 0 serious + journey 5) · gap = axe gated pages/visual-regression (เลื่อน, documented) |
| 2026-11-29 | REL-WPN-001 | แก้ไข (rev 08) | ปล่อย CR-020 ขึ้น prod (d2fbb2b8) · **GO** (RVW-006 APPROVE + QAR-007 PASS) · ไม่มี Class B/migration · rollback-safe (redeploy deployment ก่อนหน้า) · watch 24ชม = webhook health 200 + สลิป→Supabase row + /rebalance console สะอาด · ปิดหนี้ a11y modal focus-trap |
| 2026-11-29 | CR-WPN-021 | สร้าง+อนุมัติ | ทำ Google Sheet import (CR-008 เฟส 3) ใช้ได้จริง end-to-end — เจอ 3 บั๊กจากเทสสด prod แล้วแก้: (56) คืน `prompt:consent` ใน Google OAuth → ได้ refresh_token (ก่อนหน้าเอาออกเพื่อซ่อน unverified → token ตายใน 1ชม. → Sheets 401 ทั้ง import+export) · (57) `importSheetValues` สแกนหาแถวหัวคอลัมน์จริงเอง (ชีตผู้ใช้มีแถว title "📦 Assets…" บรรทัดแรก) · (58) error 401/403/header ชัด + ปุ่ม re-login (needReauth) · (59) ลบ CSV paste ออกจาก /import · (60) เปลี่ยนชื่อปุ่ม "ดูตัวอย่าง"→"ตรวจสอบข้อมูล" · Class B = Google OAuth config (ไม่มี secret/migration · ผลข้างเคียง consent ทุก login จน verify) · tsc สะอาด, unit 68/68 (+3 header-detection), e2e 14/14 · ยืนยัน import จริง 29 แถว (source=import) · commits f037afc→d46f7dc, deploy 1c9b2d51 |
| 2026-11-29 | RVW-WPN-007 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-021 · **APPROVE WITH CHANGES** · 0 BLOCKER · 1 MAJOR = import ไม่ idempotent (กดยืนยันซ้ำ/นำเข้าชีตเดิม = แถวซ้ำ) → backlog · minor = keyword หัวคอลัมน์ซ้ำ 2 ที่, force-refresh latency, consent trade-off |
| 2026-11-29 | QAR-WPN-008 | สร้าง+อนุมัติ | QA CR-021 · **PASS WITH ADVISORIES** · 0 BLOCKER · Sheet import verified prod end-to-end (29 แถว source=import) · unit 68/68, e2e 14/14 (axe /import 0 serious) · advisory = import ไม่ idempotent + consent ทุก login จน verify |
| 2026-11-29 | REL-WPN-001 | แก้ไข (rev 09) | ปล่อย CR-021 ขึ้น prod (1c9b2d51) · **GO** (RVW-007 + QAR-008) · Class B = Google OAuth prompt:consent (ไม่มี secret/migration) · ผลข้างเคียง consent ทุก login จน Google verification · rollback-safe · MAJOR ค้าง = import idempotency |
| 2026-11-29 | CR-WPN-021 | แก้ไข (rev 01) | CR-61: **ปิด MAJOR ของ RVW-007 — import idempotent** (upsert-by-name: มีอยู่แล้ว→updateHolding, ใหม่→insert, ซ้ำในชีต→ข้าม · ตอบ {inserted,updated} · UI "เพิ่มใหม่ X · อัปเดต Y") · ยืนยัน prod: re-import → อัปเดต 29/เพิ่ม 0, count คง 29 (ไม่ซ้ำ) · tsc สะอาด · deploy e41c44db · commit 708de76 |
| 2026-11-29 | REL-WPN-001 | แก้ไข (rev 10) | ปล่อย CR-021 rev 01 (idempotent import) ขึ้น prod (e41c44db) · **GO** · ปิด MAJOR RVW-007 · ไม่มี Class B/migration · verified re-import คง 29 แถว · ไม่มี MAJOR ค้างแล้ว |
| 2026-11-30 | CR-WPN-022 | สร้าง+อนุมัติ | (62) นำเข้า preview "เพิ่มใหม่/อัปเดต" · (63) QA automation: gated-API 401 (export/import/holdings/slips-confirm/prefs) + สะพานสลิป→/add (e2e 16/16) · (64) icon คู่ export↑(ArrowUpFromLine)/import↓(ArrowDownToLine) · (65) **เงินสด+เงินสำรองฉุกเฉิน = จำนวนเงิน+สกุลเงิน** (ไม่มีหน่วย · `isCashLike`=type cash‖category emergency · AssetDraft+currency · getFxToThb ราคากลาง frankfurter · POST+PATCH resolve fxToThb · HoldingPatch+currency/fxToThb) · ไม่มี Class B ใหม่ · tsc สะอาด, unit 68/68, e2e 16/16 · verify สด (export/cash) · commits f59ad05→9affc86, deploy 22cf4bbb |
| 2026-11-30 | RVW-WPN-008 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-022 · **APPROVE WITH CHANGES** · 0 BLOCKER/MAJOR · minor = CURRENCIES ซ้ำ 2 ที่, FX-outage cost-leg, live FX เฉพาะ USD, ลำดับช่องหมวดในหน้าเพิ่ม |
| 2026-11-30 | QAR-WPN-009 | สร้าง+อนุมัติ | QA CR-022 · **PASS WITH ADVISORIES** · 0 BLOCKER · cash/emergency+FX ราคากลาง verify สด · unit 68/68, e2e 16/16 (axe 9/9 0 serious) · advisory = live FX เฉพาะ USD, เคส 3 LINE ยังไม่เทส |
| 2026-11-30 | REL-WPN-001 | แก้ไข (rev 11) | ปล่อย CR-022 ขึ้น prod (22cf4bbb) · **GO** (RVW-008 + QAR-009) · ไม่มี Class B/migration ใหม่ · verify สด export/cash · rollback-safe · ไม่มี MAJOR ค้าง |
| 2026-11-30 | CR-WPN-023 | สร้าง+อนุมัติ | เฟส 1+2: (66) live FX ทุกสกุล (getFxRatesToThb invert · applyLivePrices valueFx ทุกสกุล) · (67) FX-outage guard (ดึงเรตไม่ได้→503 กัน P&L หลอก) · (68) DRY (CURRENCIES+COL_KW) · (69) UX ย้ายหมวดขึ้นก่อนจำนวน · (70) เลือกแท็บชีต gid (dropdown · กู้เคสเลือกผิดแท็บ) · (71) **แจ้งเตือนครบรอบรายบุคคล** (reminders.ts · KV `remind:*` · rebalance≥182d/risk≥365d · backfill · unit 3) · (72) เตรียมบอท rate-limit 30/วัน + memory 3 รอบ (KV · key-gated) · ไม่มี Class B ใหม่ · tsc สะอาด, unit 71/71, e2e 16/16 · commits 2678e83→fb9dc3b, deploy 2e7a5b80 |
| 2026-11-30 | RVW-WPN-009 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-023 · **APPROVE WITH CHANGES** · 0 BLOCKER/MAJOR · minor = rate นับก่อนเรียก Claude, reminder cadence รอ workflow บน main, memory ใน KV |
| 2026-11-30 | QAR-WPN-010 | สร้าง+อนุมัติ | QA CR-023 · **PASS WITH ADVISORIES** · 0 BLOCKER · FX verify (EUR/JPY/USD) + reminders unit 3/3 · unit 71/71, e2e 16/16 (axe 9/9 0 serious) · advisory = cadence รอ workflow, บอท/push เทสจริงต้อง key/LINE |
| 2026-11-30 | REL-WPN-001 | แก้ไข (rev 12) | ปล่อย CR-023 (เฟส 1+2) ขึ้น prod (2e7a5b80) · **GO** (RVW-009 + QAR-010) · ไม่มี Class B/migration ใหม่ (KV ผูกแล้ว) · rollback-safe · ไม่มี MAJOR ค้าง · advisory = reminder cadence รอ workflow บน main (แก้แล้ว dd79c80) |
| 2026-12-01 | CR-WPN-024 | สร้าง+อนุมัติ | (73) **ราคาหุ้นไทย SET สด** ผ่าน Yahoo `.BK` (`getThaiStockQuotes` → regularMarketPrice บาท · keyless · best-effort+fallback · cache 5 นาที · applyLivePrices isThaiStock valueFx=1) · (74) README โปรเจกต์ · **ToS-gray (Yahoo ไม่ทางการ · เจ้าของรับ trade-off · mitigated fallback)** · ไม่มี Class B · tsc สะอาด, unit 71/71 · verify สด PTT 38.3/KBANK 253/CPALL 51.25 · commits 1eaec13+58ea48c, deploy d109ae97 |
| 2026-12-01 | RVW-WPN-010 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-024 · **APPROVE WITH CHANGES** · 0 BLOCKER/MAJOR เชิงโค้ด · advisory = Yahoo ToS-gray (mitigated fallback/cache), per-symbol fetch, ไม่มี unit (network) |
| 2026-12-01 | QAR-WPN-011 | สร้าง+อนุมัติ | QA CR-024 · **PASS WITH ADVISORIES** · 0 BLOCKER · verify สด PTT/KBANK/CPALL · unit 71/71 · advisory = Yahoo ToS/ความเสถียร (mitigated) + ทองไทยยังไม่มีแหล่ง |
| 2026-12-01 | REL-WPN-001 | แก้ไข (rev 13) | ปล่อย CR-024 (SET prices + README) ขึ้น prod (d109ae97) · **GO** (RVW-010 + QAR-011) · ไม่มี Class B/migration · rollback-safe · advisory = Yahoo ToS-gray (fallback) · ไม่มี MAJOR ค้าง |
| 2026-12-05 | CR-WPN-025 | สร้าง+อนุมัติ | (75) **ตัด LINE web-login → Google-only SSO** (แก้ root cause "เชื่อมบัญชีไม่ได้" ซ้ำ จาก dual-identity google:email vs line:id · เอา Line provider+ปุ่มออก · LINE OA/messaging ไม่กระทบ) · (76) empty-state เมื่อ login แล้วไม่มี holdings (loadAssets คืน [] ไม่ fallback เดโม · เดโมเฉพาะ logged-out · home+/assets โชว์ CTA) · (77) format.test (unit 74) + README ที่ repo root (homepage, main+feature) + Google-only + docs section + คู่มือ domain/OAuth (custom domain เลื่อน · ใช้ pages.dev ฟรี) · ไม่มี Class B · tsc สะอาด, unit 74/74, e2e 16/16 · commits fe2c670→a4087db, deploy 0b48af2a |
| 2026-12-05 | RVW-WPN-011 | สร้าง+อนุมัติ | ทบทวนโค้ด CR-025 · **APPROVE WITH CHANGES** · 0 BLOCKER/MAJOR · minor = dead `provider==='line'` branch/AUTH_LINE_* env, พอร์ต line:* เข้าไม่ได้ (ไม่มีข้อมูลจริง) |
| 2026-12-05 | QAR-WPN-012 | สร้าง+อนุมัติ | QA CR-025 · **PASS WITH ADVISORIES** · 0 BLOCKER · Google-only SSO + empty-state · unit 74/74, e2e 16/16 (axe 9/9 0 serious) · advisory = login เทสจริงต้อง OAuth, พอร์ต line:* เข้าไม่ได้ |
| 2026-12-05 | REL-WPN-001 | แก้ไข (rev 14) | ปล่อย CR-025 ขึ้น prod (0b48af2a) · **GO** (RVW-011 + QAR-012) · ไม่มี Class B/migration · ปิด root cause เชื่อมบัญชีซ้ำซ้อน · rollback-safe · ไม่มี MAJOR ค้าง |
| 2026-12-05 | REL-WPN-001 | แก้ไข (rev 15) | **ซ้อม rollback สำเร็จ → G6 GO · ปลด Class B สุดท้าย** · rollback.sh เขียนใหม่ตรง Cloudflare (เดิม Vercel/db-reset) · `--rehearse` จริง: preview 20c7eb97 + health 200 · 36s · prod ไม่แตะ · DB additive · หลักฐาน rollback-rehearsal.log · ยืนยันผ่านศูนย์บัญชาการ (/api/run) G1→G6 ผ่านครบถึง release · คู่มือ docs/rollback-rehearsal.md |
