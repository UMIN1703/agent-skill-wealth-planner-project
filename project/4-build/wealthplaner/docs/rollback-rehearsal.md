# ซ้อม rollback (Cloudflare Pages) — ปลด G6 ให้เป็น GO

> **กฎ release gate:** "rollback ที่ไม่เคยซ้อม = NO-GO" · เอกสารนี้ให้ซ้อมจริง 1 รอบ (ปลอดภัย ย้อนได้) แล้วบันทึกหลักฐาน → G6 ผ่าน

## โมเดล rollback ของแอปนี้ (สำคัญ — ต่างจาก rollback.sh เดิม)

- **Web:** Cloudflare Pages — rollback = **สลับ production ไป deployment ก่อนหน้า** (ทำใน dashboard ทันที · ย้อนกลับได้)
- **DB (Supabase):** migration ทุกตัว **additive** (เพิ่ม column/ตาราง · ของเดิมไม่ลบ) → **ถอย "โค้ด" ไม่ต้องถอย schema** (โค้ดเก่าไม่สนใจ column ใหม่ · backward-compatible) → **ไม่ต้องรัน down-migration · ห้าม `supabase db reset` (จะล้างข้อมูล!)**

> ✅ `project/6-release/rollback.sh` **เขียนใหม่ให้ตรง Cloudflare แล้ว** — ซ้อมแบบ 1 คำสั่งได้:
> `./rollback.sh --rehearse` (build+deploy ขึ้น preview + health check · ไม่แตะ prod · บันทึกหลักฐานลง `rollback-rehearsal.log`) ·
> `./rollback.sh --to <git-ref>` (ถอย prod · ต้องซ้อมก่อน) · `--dry-run` (ดูขั้นตอน) ·
> หรือถอยแบบ instant ผ่าน **dashboard** ตามขั้นตอนด้านล่างก็ได้ (เร็วสุด)

---

## ขั้นตอนซ้อม (ทำบน production จริงแต่ย้อนได้ · ~2-3 นาที)

### 1. จดสถานะปัจจุบัน (เผื่อย้อน)
- Cloudflare → **Workers & Pages → `wealthplaner` → Deployments**
- จด **deployment ปัจจุบัน (Active)** — ตอนนี้คือ commit ล่าสุด เช่น `0b48af2a`
- จด **deployment ก่อนหน้าที่ดี** เช่น `84fe8bf9` (ตัวที่จะซ้อมถอยไป)

### 2. ถอยกลับ (rollback) + จับเวลา
- หา deployment ก่อนหน้า (`84fe8bf9`) → กดเมนู **⋯ → "Rollback to this deployment"** → ยืนยัน
- **เริ่มจับเวลา** ตั้งแต่กดจนไลฟ์ (ปกติ ~วินาที)

### 3. ยืนยันว่าถอยสำเร็จ
```bash
# เปิดเว็บ หรือ curl ดูว่าเสิร์ฟเวอร์ชันเก่าแล้ว (ยังโหลด 200 ได้)
curl -s -o /dev/null -w "http=%{http_code}\n" https://wealthplaner.pages.dev/
# เช็ก endpoint ที่รู้ผล (ควร 200 · ไม่พัง)
curl -s https://wealthplaner.pages.dev/api/line/webhook   # ควรได้ JSON health
```
- เปิดแอป login ดูว่าใช้งานได้ (พอร์ตโหลด · ไม่ error)

### 4. ถอยกลับมาเวอร์ชันล่าสุด (roll-forward)
- Deployments → deployment ล่าสุด (`0b48af2a`) → **⋯ → "Rollback to this deployment"** (สลับกลับมาตัวปัจจุบัน)
- หรือรัน `npm run deploy` ใหม่เพื่อสร้าง deployment ล่าสุด
- ยืนยันเว็บกลับมาเป็นเวอร์ชันปัจจุบัน

### 5. บันทึกหลักฐาน (ปิด G6)
จดลง **`project/6-release/REL-WPN-001.md`** (§ ประวัติ หรือ watch plan):
```
rollback rehearsal | <วันที่ UTC> | from 0b48af2a → 84fe8bf9 → กลับ 0b48af2a
  · time-to-rollback = <X> วินาที · health 200 · โดย <ชื่อ>
  · DB: additive (ไม่ถอย schema) → rollback-safe
```

---

## หลังซ้อมเสร็จ → G6 เป็น GO

- `/command-center` (หรือ serve.py /api/run) ตรวจ G6 จากหลักฐานใน REL → เมื่อมีบรรทัดซ้อม rollback แล้ว ให้ปรับ release gate เป็น **GO**
- (ถ้าใช้ serve.py: ตัวเช็ก G6 มองหา "rollback ซ้อมแล้ว" — ดู `serve.py` ว่าอ่านจากไฟล์ไหน แล้วเติมหลักฐานให้ตรง)

## สรุปสั้น
```
จด deployment ปัจจุบัน + ก่อนหน้า
      ▼
Dashboard → Rollback to previous (จับเวลา)
      ▼
curl/เปิดเว็บ ยืนยัน 200 + ใช้งานได้
      ▼
Rollback กลับมาตัวล่าสุด (roll-forward)
      ▼
บันทึกเวลา+ผลลง REL-WPN-001.md → G6 GO
```

> DB ไม่ต้องแตะ (additive · backward-compatible) · ทั้งหมดทำใน Cloudflare dashboard ย้อนได้ ไม่เสี่ยงข้อมูล
