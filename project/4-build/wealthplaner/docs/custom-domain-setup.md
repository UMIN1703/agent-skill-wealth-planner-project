# ตั้ง custom domain — `wealthplanner.co`

ย้ายจาก `wealthplaner.pages.dev` → **`wealthplanner.co`** (domain อยู่ใน Cloudflare แล้ว · setup ง่ายสุด)
ทำตามลำดับ 1→6 · ของเดิม `.pages.dev` ยังใช้งานได้ตลอด (ไม่พัง)

> ✅ ฝั่งโค้ดแก้ให้แล้ว (footer privacy/terms, README) · แอปใช้ `AUTH_URL ?? origin` อยู่แล้ว → ย้าย domain แค่ตั้ง env

---

## 1. ผูก custom domain ใน Cloudflare Pages

1. Cloudflare Dashboard → **Workers & Pages** → project **`wealthplaner`** → แท็บ **Custom domains**
2. **Set up a custom domain** → ใส่ `wealthplanner.co` → **Continue → Activate**
   - เพราะ domain อยู่ใน Cloudflare อยู่แล้ว → DNS (CNAME) จะถูกเพิ่มให้อัตโนมัติ · SSL ออกให้เอง (รอ ~นาที)
3. (แนะนำ) เพิ่ม `www.wealthplanner.co` อีกอัน → ตั้ง redirect www → root (ที่ Rules หรือ Redirect)

---

## 2. ตั้ง env `AUTH_URL` บน Cloudflare Pages

1. project `wealthplaner` → **Settings → Environment variables → Production**
2. เพิ่ม/แก้: **`AUTH_URL = https://wealthplanner.co`**
3. **Redeploy** (Deployments → ปุ่ม ⋯ ล่าสุด → Retry deployment · หรือรัน `npm run deploy` อีกครั้ง)
   - ทำให้ OAuth redirect_uri + ลิงก์ claim (LINE) ใช้ `wealthplanner.co` ตรงกันทั้งระบบ

---

## 3. Google Cloud Console (OAuth)

APIs & Services → **Credentials** → OAuth 2.0 Client ID ของแอป → **Authorized redirect URIs** เพิ่ม:

```
https://wealthplanner.co/api/auth/callback/google
https://wealthplanner.co/api/google/callback
```

และ **OAuth consent screen → Authorized domains** เพิ่ม: `wealthplanner.co`
(เก็บของ `.pages.dev` ไว้ก็ได้ระหว่างเปลี่ยนผ่าน)

> 👉 อันนี้คือ prerequisite ของ **Google verification** ด้วย (ดู `google-oauth-verification.md`)

---

## 4. LINE Developers Console

- **LINE Login** channel → **Callback URL** เพิ่ม:
  ```
  https://wealthplanner.co/api/auth/callback/line
  ```
- **Messaging API** channel → **Webhook URL** เปลี่ยนเป็น:
  ```
  https://wealthplanner.co/api/line/webhook
  ```
  แล้วกด **Verify** (ต้องขึ้น Success)

---

## 5. Rich menu (ปุ่มลิงก์ใน LINE ชี้ domain ใหม่)

```bash
cd project/4-build/wealthplaner
RICHMENU_BASE=https://wealthplanner.co bash scripts/richmenu/setup.sh
```

---

## 6. ตรวจสอบ (checklist หลังทำครบ)

- [ ] เปิด `https://wealthplanner.co` → แอปขึ้น (SSL เขียว)
- [ ] Login Google → ไม่ error redirect_uri_mismatch (ถ้า error = redirect URI ข้อ 3 ยังไม่ตรง)
- [ ] Login LINE → กลับเข้าแอปได้
- [ ] /import หรือ /export → Google ทำงาน
- [ ] ส่งสลิปใน LINE → ได้ลิงก์ claim ที่เป็น `wealthplanner.co`

---

## หมายเหตุ

- **cron workflow** (`.github/workflows/wealthplanner-push.yml` บน main) ยังเรียก `wealthplaner.pages.dev` — **ไม่ต้องแก้** (เป็น endpoint ภายใน CRON_SECRET-gated · `.pages.dev` ใช้ได้ตลอด) · ถ้าอยากเปลี่ยนเป็น `wealthplanner.co` ก็ได้หลัง domain ขึ้นแล้ว
- `.pages.dev` ไม่หายไปไหน — ทั้งสอง domain ชี้ deployment เดียวกัน
- หลังทุกอย่างนิ่ง + ทำ Google verification ผ่าน → เอา `prompt:'consent'` ออกจาก `src/auth.ts` ได้
