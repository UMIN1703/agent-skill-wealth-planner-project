# Change request — WealthPlanner · เฟส 1 (polish/FX) + เฟส 2 (เลือกแท็บ/เตือนรายบุคคล/เตรียมบอท)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-023 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-30 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-022 (cash currency · ปิด minor RVW-008) · CR-WPN-021 (import) · CR-WPN-018/019 (LINE/บอท) · REQ-WPN-001 F004/F005/F007 |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | roadmap หลังเทสครบ (2026-11-30): เฟส 1 polish/ความถูกต้อง + เฟส 2 เติมฟีเจอร์ — เจ้าของเลือกทำต่อเนื่อง gate รวม |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-11-30 |

---

## 1. Why this is a request, not an edit

ต่อยอดหลายจุด: FX สดทุกสกุล (F004), นำเข้าหลายแท็บ (F005), แจ้งเตือนรายบุคคล (F007/LINE · เปลี่ยนจากปฏิทินตายตัว), เตรียมบอทให้ปลอดภัย → กระทบหลายฟีเจอร์ + เพิ่ม logic ใหม่ (reminder state, rate-limit) → ออกเป็นคำขอ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-66 | Live FX ทุกสกุล (EUR/JPY/GBP แปลงมูลค่าด้วยเรตสด ไม่ใช่แค่ USD) | F004 | — |
| CR-67 | FX-outage guard — ดึงเรตไม่ได้ → ปฏิเสธการบันทึก (กัน P&L หลอก) | F001/F004 | — |
| CR-68 | DRY — รวม CURRENCIES + keyword หัวคอลัมน์ import | — | — |
| CR-69 | UX ฟอร์มเพิ่ม — ย้ายช่อง "หมวด" ขึ้นก่อนจำนวน | F001 | — |
| CR-70 | นำเข้า: เลือกแท็บชีต (gid) ด้วย dropdown | F005 | — |
| CR-71 | แจ้งเตือนครบรอบรายบุคคล (rebalance 6 เดือน / risk 1 ปี) เก็บสถานะใน KV | LINE/F007 | — |
| CR-72 | เตรียมบอท LINE: rate-limit 30/วัน/คน + จำบทสนทนา 3 รอบ (key-gated) | F007 | — |

ไม่มี Class B ใหม่ (KV ผูกอยู่แล้ว · ไม่มี migration/secret ใหม่ · frankfurter/Anthropic ตามเดิม)

---

## 3. Requests

### CR-66 · Live FX ทุกสกุล
`prices.getFxRatesToThb(currencies)` — frankfurter ครั้งเดียว (base=THB) invert เป็น `<cur>→THB` · `applyLivePrices` รวมสกุลต่างชาติที่ไม่ใช่ USD แล้วตั้ง `valueFx` ต่อรายการ → เงินสด/เงินสำรอง EUR/JPY/GBP โชว์มูลค่าสด (เดิมใช้เรตตอนบันทึก)

### CR-67 · FX-outage guard
`/api/holdings` POST+PATCH: สกุลต่างชาติที่ดึงเรตราคากลางไม่ได้ → ตอบ 503 (ไม่เก็บ `fxToThb=1` ที่ทำให้มูลค่า/กำไรเพี้ยน) · THB=1 เสมอ

### CR-68 · DRY
ย้าย `CURRENCIES` ไป asset.ts (ใช้ร่วม add/edit) · `import.ts` ใช้ `COL_KW` ชุด keyword เดียวทั้ง header-detection และ column mapping

### CR-69 · UX ฟอร์มเพิ่ม
ย้าย select หมวด/ลดหย่อน ขึ้นก่อนแถวจำนวน → เลือก "เงินสำรองฉุกเฉิน" แล้วฟอร์มสลับเป็นจำนวนเงิน+สกุลเงินด้านล่าง (ลำดับ top-down)

### CR-70 · เลือกแท็บชีต
`readSheetValues` คืน `{values, tabs, usedGid}` · route รับ `body.gid` + ส่ง tabs/gid กลับทั้ง preview และ header-mismatch (เลือกผิดแท็บแล้วแก้ได้) · /import มี dropdown แท็บเมื่อชีต >1 แท็บ (เปลี่ยนแล้ว preview ใหม่)

### CR-71 · แจ้งเตือนรายบุคคล
`src/lib/reminders.ts` — สถานะใน KV (`remind:<userKey>`): `rebalancedAt`/`riskAssessedAt` (ตั้งตอน /api/prefs save) + `remindedRebalanceAt`/`remindedRiskAt` (กันเตือนซ้ำ) · pure `rebalanceDue(≥182d)`/`riskDue(≥365d)` (unit-tested) · cron rebalance/risk push เฉพาะคนครบรอบจริง + backfill ผู้ใช้เดิม (anchor=วันนี้) · monthly การ์ดเหมือนเดิม (ทุกคน)

### CR-72 · เตรียมบอท
`lineBot.checkBotRate` (KV รายวัน 30 ครั้ง · เกิน → ตอบ cap ไม่เรียก Claude) + `getBotMemory`/`appendBotMemory` (KV · 3 รอบ · TTL 6 ชม.) · `askPortfolioBot` รับ history แทรกก่อนบริบทปัจจุบัน · webhook: rate-check → memory → ask → append · บอทยัง dormant (ไม่มี key) — safety rail

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | ความถูกต้อง FX ต่างสกุล + นำเข้าหลายแท็บ + เตือนรายบุคคล (แทนปฏิทินตายตัว) + บอทพร้อมเปิดอย่างปลอดภัย |
| Effort | เสร็จ · tsc สะอาด · unit 71/71 (+reminders 3) · e2e 16/16 · deploy ล่าสุด 2e7a5b80 · commits 2678e83→fb9dc3b (7) |
| Class B | ไม่มีใหม่ (KV ผูกแล้ว · ไม่มี migration/secret) |
| ความปลอดภัย | FX-outage กัน P&L หลอก · บอท rate-limit กันค่าใช้จ่าย · reminder best-effort (ไม่กระทบผล) |

## 5. ไม่รวมในรอบนี้ (backlog)
- GitHub Actions (บน main) เรียก rebalance/risk รายเดือน (granularity ละเอียด · code พร้อม) · เปิดบอทจริง (ANTHROPIC_API_KEY · เจ้าของ) · เฟส 3 (domain/verify/keys) · เฟส 4 (gold/SET prices บล็อก, .xlsx, visual-regression)

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-11-30 | All | เปิดคำขอ: เฟส 1 (live FX ทุกสกุล, FX-outage guard, DRY, UX ฟอร์ม) + เฟส 2 (เลือกแท็บชีต, แจ้งเตือนรายบุคคล KV, เตรียมบอท rate-limit+memory) · ไม่มี Class B ใหม่ | system-analyst | เจ้าของโครงการ (solo) |
