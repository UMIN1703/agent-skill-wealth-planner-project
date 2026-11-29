# Change request — WealthPlanner · บอทคุยอิสระใน LINE ด้วย Claude API (key-gated)

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | CR-WPN-019 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-29 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | REQ-WPN-001 F007(REQ-07 AI assistant) · CR-WPN-018 · project.yml scope.out (AI assistant เลื่อนออก) |
| ผู้จัดทำ | นักวิเคราะห์ระบบ |
| Origin | คำขอเจ้าของ 2026-11-29 (Batch 5.6) — เปิดบอทคุยอิสระใน LINE ตอบจากพอร์ตจริง (ออปชัน · ต้องมี API key) |
| Requested by | เจ้าของโครงการ |
| Approved by | เจ้าของโครงการ (solo) 2026-11-29 |

---

## 1. Why this is a request, not an edit

เปิด REQ-07 (ผู้ช่วย AI) ที่เดิม `scope.out` เลื่อนออก → เพิ่มความสามารถใหม่ (บอทคุยอิสระด้วย LLM) + ประเด็น disclaimer/ความปลอดภัยด้านการลงทุน → ออกเป็นคำขอ

## 2. Request summary

| # | เรื่อง | กระทบ | Class B |
|---|---|---|---|
| CR-50 | บอทคุยอิสระใน LINE (Claude API) ตอบจากพอร์ตจริง · key-gated | F007/F009 | `ANTHROPIC_API_KEY` (ออปชัน) |

---

## 3. Requests

### CR-50 · บอทคุยอิสระ (Claude API)
`src/lib/lineBot.ts` → `askPortfolioBot(question, context)` เรียก Anthropic Messages API (raw HTTP · edge · `anthropic-version: 2023-06-01`) ·
model ดีฟอลต์ `claude-opus-4-8` (override ด้วย `ANTHROPIC_MODEL`) · `botConfigured()` gate ด้วย `ANTHROPIC_API_KEY` ·
webhook: ข้อความที่**ไม่ใช่** "สรุปพอร์ต" → ถ้ามี key → สร้างบริบท = สรุปพอร์ต (ราคาสด) ของผู้ใช้ → ถาม Claude → reply + ต่อท้าย "* ข้อมูลเชิงการศึกษา ไม่ใช่คำแนะนำการลงทุน" · ไม่มี key → ข้อความ help เดิม (ไม่เปลี่ยนพฤติกรรม) ·
**ความปลอดภัย (system prompt):** ไม่ใช่ที่ปรึกษามีใบอนุญาต · ห้ามชี้นำซื้อ/ขายเฉพาะตัว · ห้ามรับประกันผลตอบแทน · ไม่รู้ให้บอกตรง อย่าเดาตัวเลข · ตอบสั้นเหมาะแชต

---

## 4. Combined impact

| Dimension | Effect |
|---|---|
| Scope | เปิด REQ-07 (ผู้ช่วย AI) แบบออปชัน · ตอบจากพอร์ตจริง (ราคาสด) |
| Effort | สร้างเสร็จ · tsc สะอาด · 63 เทส · deploy ec5aa790 · commit 9c78b46 |
| Class B | `ANTHROPIC_API_KEY` (ไม่ตั้ง = บอทปิด · ไม่กระทบของเดิม) · มีค่าใช้จ่ายต่อข้อความเมื่อเปิด |
| ความปลอดภัย | disclaimer ทุกคำตอบ + system prompt กันคำแนะนำซื้อ/ขายเฉพาะตัว · key server-only |

## 5. ไม่รวมในรอบนี้ (backlog)
- จำกัด rate/โควตาต่อผู้ใช้ (กันค่าใช้จ่ายพุ่ง) · จดจำบทสนทนาหลายรอบ (ตอนนี้ตอบทีละข้อความ ไม่มี memory) · เลือกให้บอทตอบเฉพาะข้อความที่เป็นคำถาม

## 6. Revision history

| Rev | Date | Clauses | Substance and reason | Author | Approver |
|---|---|---|---|---|---|
| 00 | 2026-11-29 | All | เปิดคำขอ: บอทคุยอิสระใน LINE ด้วย Claude API (key-gated) ตอบจากพอร์ตจริง + disclaimer ไม่ใช่คำแนะนำการลงทุน · Class B = ANTHROPIC_API_KEY (ออปชัน) | system-analyst | เจ้าของโครงการ (solo) |
