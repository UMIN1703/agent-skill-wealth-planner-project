# รายงานผลการทบทวนโค้ด — WealthPlanner · รอบ CR-016/017/018

| รายการ | รายละเอียด |
|---|---|
| รหัสเอกสาร | RVW-WPN-004 |
| ฉบับแก้ไขครั้งที่ | 00 |
| วันที่มีผลบังคับใช้ | 2026-11-28 |
| สถานะ | อนุมัติแล้ว |
| เอกสารอ้างอิง | CR-WPN-016/017/018 · REQ-WPN-001 F001/F006/F007/F008/F009 |
| ผู้ทบทวน | code-reviewer (บทบาท, solo) |

---

## 1. ขอบเขต
**Decision:** APPROVE WITH CHANGES
**Scope:** CR-016 (rebalance พอร์ตจริง + ฟิลด์ symbol/ticker) · CR-017 (หน้า /terms) · CR-018 (LINE OA ผู้ช่วย: สรุป/เชื่อมบัญชี/ข้อสังเกต/Flex/แจ้งเตือน)
**ยืนยัน:** `tsc --noEmit` สะอาด · 64 เทสผ่าน · push/pushไลน์จริงสำเร็จ (links=1,pushed=1)

## 2. Correctness
- ✅ ฟิลด์ symbol: insert/update/patch ส่ง symbol (ตัวพิมพ์ใหญ่) · backward-compat (แถวเก่า null) · applyLivePrices ใช้ symbol ก่อนเดาชื่อ (TC ผ่าน)
- ✅ rebalance: computeRebalanceGap union หมวด · demo/empty → notice · เป้าหมาย save/normalize ถูก
- ✅ เชื่อมบัญชี OA: `/line/link` ตรวจ signed claim (`id==='oalink'`) กันผูกมั่ว · webhook resolve `getOaLink` ก่อน fallback `line:<id>` · pure summary/insights/flex มีเทส
- [MAJOR] **LINE "สรุปพอร์ต"/push ใช้ราคาที่เก็บ (listHoldings) ไม่ได้ apply live prices เหมือนเว็บ (loadAssets)** → สินทรัพย์ที่มี ticker จะเห็น P&L ต่างกันระหว่างเว็บ (สด) กับ LINE (ต้นทุน) · ควรให้ LINE ใช้ราคาสดด้วย → backlog

## 3. Reuse
- ✅ buildPortfolioFlex/Text/Insights รวมที่ lineSummary.ts · targetsForRisk/categoryAllocation reuse จาก portfolio.ts (ไม่ซ้ำ logic)
- [MINOR] cron endpoint + webhook สร้าง targets map เหมือนกัน (`prefs?.targets ?? targetsForRisk(...)`) 2 ที่ → ยกเป็น helper ได้

## 4. Clarity
- ✅ webhook แตกสาขา (image/summary/help) อ่านได้ · oaLink/claim ชัดเจน · การ์ด Flex มีคอมเมนต์โครงสร้าง
- [MINOR] `app/api/line/webhook/route.ts` เริ่มยาว (slip + summary + link) — ยังโอเค แต่จับตา

## 5. Maintainability
- [MINOR] `CRON_SECRET` ส่งใน query (?key=) — GitHub Actions mask ให้ แต่ header จะรัดกุมกว่าเล็กน้อย
- [MINOR] `listOaLinks` ยิง KV get ต่อ 1 key (N ครั้ง) — ผู้ใช้น้อยโอเค · workflow อยู่บน `main` (คนละ branch กับ prod) ต้องจำว่าแก้ 2 ที่
- [MINOR] อีเมลติดต่อใน /terms + /privacy ฮาร์ดโค้ด (เจ้าของทราบ)

## 6. จุดดี
reply Flex มี fallback เป็น text ถ้าพลาด (ไม่เงียบ) · เชื่อมบัญชี OA แก้ปัญหา userId ข้าม provider อย่างถูกต้อง (ไม่ใช่ workaround มั่ว) · ข้อสังเกตมี disclaimer เสมอ ไม่ชี้นำซื้อ/ขาย

## 7. สรุป
ไม่มี BLOCKER · 1 MAJOR (LINE ใช้ราคาที่เก็บ ไม่สด) เป็น backlog ที่ documented · minor เป็น polish → **APPROVE WITH CHANGES**

## 8. Revision history
| Rev | Date | ข้อ | สาระ/เหตุผล | ผู้จัดทำ | ผู้อนุมัติ |
|---|---|---|---|---|---|
| 00 | 2026-11-28 | ทั้งหมด | ทบทวน CR-016/017/018 · APPROVE WITH CHANGES · 1 MAJOR (LINE stored-price ไม่สด) + MINOR → backlog | code-reviewer | เจ้าของโครงการ (solo) |
