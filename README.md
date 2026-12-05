<div align="center">

# 💰 WealthPlanner

**แอปจัดการพอร์ตการลงทุนและความมั่งคั่งส่วนบุคคล — ภาษาไทย**

ติดตามสินทรัพย์ทุกคลาสในที่เดียว · ราคา/อัตราแลกเปลี่ยนสด · ปรับสมดุลตามความเสี่ยง · นำเข้าจาก Google Sheet · ผู้ช่วยผ่าน LINE

[🌐 ใช้งานจริง](https://wealthplaner.pages.dev) · Next.js 14 · Cloudflare Pages · Supabase · NextAuth · LINE Messaging API

📂 ซอร์สโค้ดแอปอยู่ที่ [`project/4-build/wealthplaner/`](project/4-build/wealthplaner)

</div>

---

## ✨ ฟีเจอร์หลัก

| ด้าน | รายละเอียด |
|---|---|
| 📊 **ภาพรวมพอร์ต** | มูลค่ารวม · กำไร/ขาดทุนจริง · กราฟการเติบโต · สัดส่วนตามหมวด (allocation) · ซ่อนตัวเลขได้ |
| 🧾 **จัดการสินทรัพย์** | เพิ่ม/แก้ไข/ลบ ทุกคลาส (หุ้นไทย·ตปท.·ETF·กองทุน·SSF/RMF·ทอง·คริปโต·ตราสารหนี้·เงินสด·PVD·ประกัน) |
| 💵 **เงินสด/เงินสำรองหลายสกุล** | ใส่แค่จำนวนเงิน + สกุลเงิน (THB/USD/EUR/JPY/GBP/CNY/SGD) · FX ดึงราคากลางอัตโนมัติ |
| 📈 **ราคา/เรตสด** | FX ทุกสกุล (Frankfurter/ECB) · คริปโต (CoinGecko) · หุ้นต่างประเทศ (Finnhub) · หุ้นไทย SET (Yahoo `.BK`) |
| ⚖️ **ปรับสมดุล (Rebalance)** | ตั้งเป้าหมายต่อหมวด · สัดส่วนแนะนำตามแบบประเมินความเสี่ยง · คำนวณส่วนต่างที่ต้องปรับ |
| 🛡️ **แบบประเมินความเสี่ยง** | ประเมิน 5 ระดับ → สัดส่วนเป้าหมายที่เหมาะกับคุณ |
| 📥 **นำเข้าจาก Google Sheet** | วางลิงก์ → เลือกแท็บ → พรีวิว → นำเข้า · หาแถวหัวคอลัมน์เอง · **นำเข้าซ้ำได้ (upsert ไม่สร้างซ้ำ)** |
| 📤 **ส่งออกเป็น Google Sheet** | สร้างรายงานพอร์ตในไดรฟ์ของคุณ |
| 💬 **ผู้ช่วยผ่าน LINE** | ส่งสลิป → OCR → บันทึกเข้าพอร์ต · พิมพ์ "สรุปพอร์ต" → การ์ด Flex · แจ้งเตือนครบรอบรายบุคคล · บอทคุยด้วย Claude (ออปชัน) |

> ⚠️ ข้อมูลในแอปเป็นเชิงการศึกษา **ไม่ใช่คำแนะนำการลงทุน** ตามเกณฑ์ ก.ล.ต. — ดู [/terms](https://wealthplaner.pages.dev/terms)

---

## 🏗️ สถาปัตยกรรม

```mermaid
flowchart LR
  U([ผู้ใช้]) --> Web["Next.js App<br/>(Cloudflare Pages · edge)"]
  LINE([LINE OA]) -->|webhook| Web
  GHA["GitHub Actions<br/>(cron รายเดือน)"] -->|/api/cron/push| Web
  Web --> Auth["NextAuth v5<br/>Google SSO"]
  Web --> DB[("Supabase<br/>holdings · prefs · snapshots")]
  Web --> KV[("Cloudflare KV<br/>slip · OA link · reminders")]
  Web --> FX["Frankfurter FX · CoinGecko · Finnhub"]
  Web --> GS["Google Sheets/Drive API"]
  Web -.ออปชัน.-> Claude["Anthropic Claude API"]
```

- **Runtime:** Edge ทุก route (`@cloudflare/next-on-pages`)
- **Auth:** NextAuth v5 — **Google SSO อย่างเดียว** (LINE ใช้เฉพาะ OA/messaging ไม่ใช่ login) · Google token เก็บ scope Drive/Sheets
- **Data:** Supabase (PostgREST + service_role, server-only) · Cloudflare KV สำหรับ slip staging / OA account link / reminder state
- **Business logic:** รวมอยู่ใน `src/lib/*` แบบ pure function + มี unit test (ไม่พึ่ง framework)

---

## 🧰 Tech stack

`Next.js 14.2` · `React 18` · `TypeScript` · `NextAuth v5` · `Supabase` · `Cloudflare Pages/KV` · `Tesseract.js` (OCR) · `lucide-react` · `Playwright` + `@axe-core` · `node:test`

---

## 🚀 เริ่มพัฒนา (local)

```bash
cd project/4-build/wealthplaner      # ซอร์สโค้ดแอปอยู่ในโฟลเดอร์นี้
npm install
cp .env.local.example .env.local     # แล้วเติมค่า (ดูตารางด้านล่าง)
npm run dev                          # http://localhost:3000
```

สำหรับทดสอบ LINE webhook / Google OAuth ให้เปิด public URL ด้วย `ngrok http 3000`
(ตั้ง `AUTH_URL` = URL นั้น · อย่าตั้ง `HOSTNAME=0.0.0.0`)

### ตัวแปรแวดล้อม

| ตัวแปร | ใช้ทำอะไร | จำเป็น |
|---|---|---|
| `AUTH_SECRET` | เซ็น session ของ NextAuth | ✅ |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google OAuth (login + Drive/Sheets) | ✅ |
| `AUTH_URL` | base URL สำหรับ callback | ✅ (dev) |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | ฐานข้อมูลพอร์ต (server-only) | ✅ |
| `LINE_CHANNEL_SECRET` / `LINE_CHANNEL_ACCESS_TOKEN` | LINE Messaging API (สลิป/สรุป/แจ้งเตือน) | ✅ |
| `CRON_SECRET` | ป้องกัน endpoint แจ้งเตือน (GitHub Actions เรียก) | ✅ |
| `FINNHUB_API_KEY` | ราคาหุ้นต่างประเทศแบบสด | ⬜ ออปชัน |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | เปิดบอทคุยอิสระใน LINE (ดีฟอลต์ `claude-opus-4-8`) | ⬜ ออปชัน |

> 🔐 `.env.local` ถูก gitignore ไว้ — อย่า commit · `service_role` key ใช้เฉพาะฝั่งเซิร์ฟเวอร์

---

## 📜 สคริปต์

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | รัน dev server |
| `npm test` | unit test ตรรกะธุรกิจ (`src/lib/*.test.ts`) — 74 เคส |
| `npm run test:e2e` | Playwright ทั้งหมด (a11y + journey) |
| `npm run test:a11y` | สแกน WCAG 2.2 AA ด้วย axe (9 หน้า) |
| `npm run test:journey` | ตรวจความสอดคล้องทั้งระบบ (public/gated/ลิงก์/LINE webhook) |
| `npm run deploy` | build + deploy ขึ้น Cloudflare Pages |

---

## 🗂️ โครงสร้าง

```
app/            หน้า + API routes (App Router · edge)
  ├─ assets/ add/ rebalance/ activity/ import/ profile/ …
  ├─ login/ privacy/ terms/
  ├─ line/        หน้าเชื่อมบัญชี OA
  └─ api/         holdings · prefs · slips · import/export sheet · line/webhook · cron/push …
src/
  ├─ lib/         ตรรกะธุรกิจ (pure + tested): portfolio · finance · asset · rebalance · risk ·
  │               prices · import · slip · reminders · lineBot · supabase …
  ├─ components/  UI (AssetList · RebalanceForm · RiskForm · GrowthChart · …)
  └─ auth.ts      NextAuth config
e2e/            Playwright (a11y.spec · journey.spec)
scripts/        เครื่องมือ (เช่น rich menu ของ LINE)
```

---

## ☁️ Deployment

- **Hosting:** Cloudflare Pages (production branch = `feature/F008-login-sso`) · deploy ด้วย `npm run deploy`
- **Secrets:** ตั้งใน Cloudflare Pages (production) ให้ครบตามตารางข้างบน
- **แจ้งเตือน (cron):** Cloudflare Pages ไม่มี cron → ใช้ **GitHub Actions** (`.github/workflows/wealthplanner-push.yml` บน branch `main`) เรียก `/api/cron/push` ทุกต้นเดือน แล้วเซิร์ฟเวอร์กรองว่าใครครบรอบ (ปรับพอร์ต 6 เดือน · ประเมินเสี่ยง 1 ปี) ต้องตั้ง repo secret `CRON_SECRET`

---

## ✅ คุณภาพ

- Unit test 74 เคส (business logic ครอบ FX · P&L · allocation · import mapping · slip OCR · reminders)
- e2e: axe WCAG 2.2 AA (9 หน้า · 0 serious) + journey consistency (7 เช็ก)
- **Release gate ผ่านครบ G1→G6** (QA PASS · code review APPROVE · rollback ซ้อมจริงแล้ว → G6 GO) — ไม่มี blocker ค้าง
- เอกสารควบคุมของโปรเจกต์ (PRD/SRS/CR/RVW/QAR/REL) อยู่ใน `project/` ตามกระบวนการ bootcamp

---

## 📚 เอกสารเพิ่มเติม (`docs/`)

| ไฟล์ | เนื้อหา |
|---|---|
| [`deploy-cloudflare.md`](project/4-build/wealthplaner/docs/deploy-cloudflare.md) | ขั้นตอน deploy + ตั้ง secrets บน Cloudflare Pages |
| [`custom-domain-setup.md`](project/4-build/wealthplaner/docs/custom-domain-setup.md) | ผูก custom domain (เมื่อจะเปิดสาธารณะ) |
| [`google-oauth-verification.md`](project/4-build/wealthplaner/docs/google-oauth-verification.md) | submit Google OAuth verification + ทางลัดโหมดใช้คนเดียว (test user) |
| [`rollback-rehearsal.md`](project/4-build/wealthplaner/docs/rollback-rehearsal.md) | ซ้อม rollback (Cloudflare Pages) ปลด G6 → GO · ใช้คู่กับ `project/6-release/rollback.sh` |
| [`F009-classb-runbook.md`](project/4-build/wealthplaner/docs/F009-classb-runbook.md) | runbook ตั้งค่า LINE / Google / KV สำหรับฟีเจอร์สลิป |
| `supabase-*.sql` | migration ตาราง holdings / prefs / snapshots |

---

<div align="center">
<sub>สร้างด้วย ❤️ สำหรับการบริหารความมั่งคั่งส่วนบุคคล · ข้อมูลเชิงการศึกษา ไม่ใช่คำแนะนำการลงทุน</sub>
</div>
