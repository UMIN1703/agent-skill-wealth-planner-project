# Change request — WealthPlanner · LINE OA เป็นผู้ช่วย (สรุปพอร์ต + ข้อสังเกต + แจ้งเตือน)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-018 |
| ฉบับแก้ไขครั้งที่ | 01 |
| วันที่มีผลบังคับใช้ | 2026-11-28 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | REQ-WPN-001 F009/F007 · CR-WPN-002/005/012 · DSN-WPN-001 |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-11-24/28 — เปลี่ยนบทบาท LINE OA จาก "ที่บันทึกสลิป" → ผู้ช่วยดูพอร์ต + แจ้งเตือน (OCR ฟรีรันบน server ไม่ได้) |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-11-28 |

---

## 1. Why this is a request, not an edit

ขยาย/เปลี่ยนบทบาท F009: LINE OA เดิมใช้รับสลิป → เพิ่มความสามารถ "ผู้ช่วย" (สรุปพอร์ต, ข้อสังเกต, แจ้งเตือน) + ชั้นเชื่อมบัญชีใหม่ (OA userId ↔ พอร์ต) → ออกเป็นคำขอ (สลิปยังใช้ได้เหมือนเดิม)

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-44 | webhook ตอบข้อความ "สรุปพอร์ต" → reply สรุปพอร์ตจริง (5.1) | F009 | ไม่มี |
| CR-45 | เชื่อมบัญชี OA: map messaging userId ↔ portfolio key (ข้ามปัญหา provider) (5.1b) | F009/F008 | KV `oa:*` |
| CR-46 | rich menu ปุ่ม "สรุปพอร์ต" (message action) (5.2) | F009 · DSN | ไม่มี |
| CR-47 | ข้อสังเกต rule-based (ส่วนต่างจากเป้า · รายการไม่มีราคาสด) (5.3) | F006/F007 | ไม่มี |
| CR-48 | การ์ด Flex สรุปพอร์ต (5.4) | DSN | ไม่มี |
| CR-49 | แจ้งเตือน push ตามเวลา (endpoint + external scheduler) (5.5) | F009 | `CRON_SECRET` + scheduler |

---

## 3. Requests

### CR-44 · สรุปพอร์ตผ่านข้อความ
webhook จับข้อความ "สรุปพอร์ต" (`isSummaryRequest`) → ดึงพอร์ตจริง (`listHoldings`) → reply สรุป (มูลค่า/ต้นทุน/กำไร/สัดส่วน) · `buildPortfolioSummaryText` pure (+เทส) · พอร์ตว่าง/ไม่เชื่อม → ปุ่มชวนเพิ่ม/เชื่อม

### CR-45 · เชื่อมบัญชี OA (ข้ามปัญหา provider)
LINE ให้ userId ต่างกันระหว่าง LINE Login channel กับ Messaging API channel (ผูกกับ provider) → messaging userId (`U9ba…`) ≠ key พอร์ต (`line:U799…`) ·
แก้ด้วย map ใน KV: `oa:<messagingUserId> → portfolioKey` (`oaLink.ts`) · หน้า `/line/link?t=<signed>` (verifyClaim กันผูกมั่ว) → login → `resolveUserKey` → `saveOaLink` · webhook resolve ผ่าน `getOaLink` ก่อน fallback `line:<id>`

### CR-46 · rich menu "สรุปพอร์ต"
เปลี่ยนช่อง "รายการสลิป" → **"สรุปพอร์ต"** (ไอคอนกราฟแท่ง · `action.type=message, text="สรุปพอร์ต"`) ใน `scripts/richmenu/` (make-image.py + setup.sh) · แตะ → ส่งข้อความ → เข้า CR-44

### CR-47 · ข้อสังเกต rule-based
`buildPortfolioInsights` — เทียบสัดส่วนปัจจุบันกับเป้า (prefs.targets / โมเดลตามความเสี่ยง) → รายงานส่วนต่าง ≥5% สูงสุด 2 อัน + ชวนใส่ ticker ถ้ามีรายการไม่มีราคาตลาด · มี disclaimer "ไม่ใช่คำแนะนำการลงทุน" เสมอ · ตรงเป้า = ไม่ขึ้น (ไม่ชี้นำซื้อ/ขาย)

### CR-48 · การ์ด Flex
`buildPortfolioFlex` — bubble พื้นดำ brand + มูลค่า/P&L/สัดส่วน (แถบ bar ต่อหมวด) + ข้อสังเกต + ปุ่มเปิดแอป · `replyLineFlex` ใน lineApi · webhook ใช้ Flex, fallback เป็นข้อความถ้า flex พลาด

### CR-49 · แจ้งเตือน push ตามรอบปฏิทิน (rev 01)
Cloudflare Pages ไม่มี cron → endpoint `/api/cron/push?key=<CRON_SECRET>&type=<...>` (GET/POST) · `listOaLinks` (KV list) → วน push ตาม **type** (ปฏิทินตายตัว):
**monthly** (ทุกต้นเดือน) = การ์ด Flex สรุป + ชวนอัปเดตข้อมูล · **rebalance** (ม.ค./ก.ค.) = ชวนปรับสมดุล + ปุ่ม /rebalance · **risk** (ม.ค.) = ชวนประเมินความเสี่ยง + ปุ่ม /profile/risk (ไม่พึ่งพอร์ต) ·
พอร์ตว่าง = ข้าม (ยกเว้น risk) · scheduler = GitHub Actions `.github/workflows/wealthplanner-push.yml` (3 cron → map `github.event.schedule`→type · ไฟล์อยู่บน branch `main` เพราะ schedule ทำงานจาก default branch)

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | LINE OA = ผู้ช่วย (สรุป/ข้อสังเกต/แจ้งเตือน) + ชั้นเชื่อมบัญชี OA · สลิปยังทำงานเดิม |
| Effort | สร้างเสร็จ · tsc สะอาด · 64 เทส · push สำเร็จจริง (links=1,pushed=1) · commits 673b3ab…dab64fe + main 8dce879 |
| Class B | KV `oa:*` (ใช้ namespace SLIP_INDEX เดิม) · `CRON_SECRET` (ตั้งแล้ว prod) · GitHub secret CRON_SECRET (ตั้งแล้ว) |
| ความปลอดภัย | เชื่อมบัญชีใช้ signed claim · push endpoint กันด้วย CRON_SECRET · ข้อสังเกตมี disclaimer ไม่ใช่คำแนะนำ |

## 5. ไม่รวมในรอบนี้ (backlog)
- 5.6: บอทคุยอิสระด้วย Claude API (ค่า API + key) · สรุปใน LINE ใช้ราคาที่เก็บ (ยังไม่ apply live prices เหมือนเว็บ) · ลิมิต push LINE OA ฟรี/เดือน

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 01 | 2026-11-28 | CR-49 | เปลี่ยนแจ้งเตือนเป็นรอบปฏิทินตายตัว: monthly(ต้นเดือน)/rebalance(ม.ค.+ก.ค.)/risk(ม.ค.) ผ่าน ?type= + workflow 3 cron | system-analyst | เจ้าของโครงการ (solo) |
| 00 | 2026-11-28 | All | เปิดคำขอ: LINE OA เป็นผู้ช่วย — สรุปพอร์ต (text/Flex), เชื่อมบัญชี OA (KV map ข้ามปัญหา provider), rich menu, ข้อสังเกต rule-based, แจ้งเตือน push (cron ภายนอก) · Class B = KV oa:* + CRON_SECRET | system-analyst | เจ้าของโครงการ (solo) |
