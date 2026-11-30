# ขั้นตอน submit Google OAuth verification — WealthPlanner

เอกสารนี้อธิบายวิธีเอาแอปผ่าน **Google OAuth verification** เพื่อลบหน้าเตือน
**"Google hasn't verified this app"** + หน้าขอ consent ที่โผล่ทุก login

> Google Cloud project ของแอป: **`wealth-planner-511207`**
> Scope ที่แอปขอ: `drive.file` (ไม่ sensitive) + **`spreadsheets` (sensitive)** ← ตัวที่ทำให้ต้อง verify

---

## ⚡ ทางลัด: ใช้คนเดียว/กลุ่มเล็ก (ไม่ต้อง verify · 5 นาที)

ถ้ายังไม่เปิดสาธารณะ ทำแค่นี้พอ — **ไม่ต้องมี domain/วิดีโอ/รีวิว:**

1. ไป **Google Cloud Console → APIs & Services → OAuth consent screen** (project `wealth-planner-511207`)
2. ดูให้ **Publishing status = "Testing"** (ถ้าเป็น In production อยู่ ก็ยังเพิ่ม test user ได้เหมือนกัน · Testing จะไม่มีหน้าเตือนให้คนนอก)
3. เลื่อนไปหัวข้อ **Test users → + ADD USERS** → ใส่ **อีเมล Google ของคุณ** (และของคนอื่นที่อยากให้ใช้ · รวม ≤100)
4. **Save** → เสร็จ · login ด้วยอีเมลที่เพิ่มได้เลย

**ข้อควรรู้ของโหมดนี้:**
- ✅ ใช้ได้ทันที · นำเข้า/ส่งออก Google Sheet ได้ครบ
- ⚠️ อาจยังเห็นหน้า **"unverified app"** → กด **Advanced → Go to WealthPlanner (unsafe)** → Allow (ครั้งแรก)
- ⚠️ refresh token **หมดอายุ ~7 วัน** → ถ้าวันไหน import/export ขึ้น "สิทธิ์ Google หมดอายุ" ให้ **ออกจากระบบ → login Google ใหม่** (แอปมีปุ่มให้แล้ว) · เป็นเรื่องปกติของโหมด Testing
- ไม่ต้องแก้โค้ดอะไร — `prompt:'consent'` ที่ใส่ไว้ (CR-021/022) รองรับโหมดนี้อยู่แล้ว

> พอจะเปิดสาธารณะค่อยทำ verify เต็มตามข้อ 1–7 ด้านล่าง (ต้องมี custom domain ก่อน)

---

## 0. ต้อง verify จริงไหม? (อ่านก่อน)

มี 2 ทางเลือก — เลือกตามจำนวนผู้ใช้จริง:

| | **ก. อยู่โหมด Testing (ไม่ verify)** | **ข. Verify เต็ม (Production)** |
|---|---|---|
| ใครใช้ได้ | เฉพาะ **test users ที่เพิ่มเอง (≤100 คน)** | ทุกคน ไม่จำกัด |
| หน้าเตือน unverified | ❌ ยังโผล่ | ✅ หายถาวร |
| refresh token | หมดอายุใน **7 วัน** (ต้อง login ใหม่) | อยู่ถาวร |
| ใช้เวลา/ความยุ่ง | ตั้งค่า 5 นาที | **ต้องมี domain + วิดีโอ + รีวิวหลายวัน–สัปดาห์** |

👉 **ถ้าใช้ส่วนตัว/กลุ่มเล็ก** — ทางเลือก ก. พอแล้ว (ข้ามเอกสารนี้ · แค่เพิ่มตัวเองเป็น test user)
👉 **ถ้าจะเปิดสาธารณะ** — ทำทางเลือก ข. ตามด้านล่าง

---

## 1. สิ่งที่ต้องมีก่อน (prerequisites สำหรับการ verify เต็ม)

- [ ] **Custom domain ที่คุณเป็นเจ้าของ** (เช่น `wealthplanner.com`)
      — ⚠️ **สำคัญ:** Google ต้องให้ยืนยันความเป็นเจ้าของโดเมน · `wealthplaner.pages.dev` (ของ Cloudflare) **ยืนยันไม่ได้** → ต้องมี custom domain ก่อน (ดู backlog เฟส 3)
- [ ] หน้า **Home / Privacy Policy / Terms** อยู่บน domain นั้น (แอปมี `/privacy` + `/terms` แล้ว · แค่ชี้ custom domain)
- [ ] สิทธิ์ Owner/Editor ใน Google Cloud project `wealth-planner-511207`
- [ ] โลโก้แอป (แนะนำ · สี่เหลี่ยมจัตุรัส ≥120×120px)

---

## 2. ยืนยันความเป็นเจ้าของโดเมน (Search Console)

1. ไป **[Google Search Console](https://search.google.com/search-console)** → **Add property** → เลือก **Domain** → ใส่ `wealthplanner.com`
2. Google จะให้ **TXT record** → เอาไปใส่ที่ **Cloudflare DNS** (Dashboard → domain → DNS → Add record → Type `TXT`)
3. กด **Verify** ใน Search Console (รอ DNS propagate ~ไม่กี่นาที)
4. ใช้ **อีเมล/บัญชีเดียวกัน** กับที่เป็นเจ้าของ Google Cloud project

---

## 3. ตั้งค่า OAuth consent screen

ไป **Google Cloud Console → APIs & Services → OAuth consent screen** (เลือก project `wealth-planner-511207`)

1. **User type:** External
2. **App information:**
   - App name: `WealthPlanner`
   - User support email: อีเมลคุณ
   - App logo: อัปโหลดโลโก้ (ถ้ามี)
3. **App domain:**
   - Application home page: `https://wealthplanner.com`
   - Privacy policy link: `https://wealthplanner.com/privacy`
   - Terms of service link: `https://wealthplanner.com/terms`
4. **Authorized domains:** เพิ่ม `wealthplanner.com` (ต้องตรงกับที่ verify ใน Search Console)
5. **Developer contact information:** อีเมลคุณ
6. บันทึก

---

## 4. ประกาศ scope + เหตุผล (ขั้นสำคัญของการ verify)

ในหน้า consent screen → **Scopes** → **Add or remove scopes** → เพิ่มให้ตรงกับที่แอปใช้จริง:

| Scope | ประเภท | เหตุผล (คัดลอกไปใช้ได้) |
|---|---|---|
| `.../auth/drive.file` | Recommended (ไม่ sensitive) | สร้าง/เขียนเฉพาะไฟล์ที่แอปสร้าง (รายงานพอร์ตที่ export) |
| `.../auth/spreadsheets` | **Sensitive** | ให้ผู้ใช้ **นำเข้า/ส่งออกพอร์ตการลงทุนของตัวเอง** จาก Google Sheets — อ่านชีตที่ผู้ใช้เลือกเพื่อ import รายการ และเขียนรายงานกลับ |

> `spreadsheets` เป็น **sensitive** (ไม่ใช่ restricted) → ต้องทำ **sensitive-scope verification** (วิดีโอ + เหตุผล) แต่ **ไม่ต้อง** ทำ security assessment (CASA) ที่มีค่าใช้จ่าย
> 🔎 เช็กในหน้า verification ว่า Google ขออะไรเพิ่ม — ถ้ามันจัด `spreadsheets` เป็น restricted เมื่อไหร่ ค่อยดู CASA (ปกติไม่)

---

## 5. อัดวิดีโอ demo (จำเป็นสำหรับ sensitive scope)

อัดจอ (เช่น YouTube **unlisted**) แสดงให้ครบ:
1. เข้าเว็บจาก **custom domain** → กดเข้าสู่ระบบด้วย Google → **เห็นหน้า OAuth consent + รายการ scope**
2. สาธิต **การใช้แต่ละ scope จริง** ในแอป:
   - **spreadsheets:** หน้า `/import` → วางลิงก์ชีต → นำเข้ารายการ · และ `/assets` → ปุ่มส่งออก → สร้าง Sheet
3. ให้เห็นว่าข้อมูลถูกใช้ตามที่อธิบาย (ไม่เอาไปทำอย่างอื่น)

---

## 6. Submit

1. OAuth consent screen → **Publish app** → เปลี่ยนสถานะเป็น **In production**
2. กด **Prepare for verification / Submit for verification**
3. กรอก: เหตุผลแต่ละ scope (จากข้อ 4) + ลิงก์วิดีโอ (ข้อ 5) + ยืนยัน domain/หน้า privacy
4. **Submit**

---

## 7. หลัง submit

- Google รีวิว **~ไม่กี่วัน ถึงหลายสัปดาห์** · อาจส่งอีเมลขอข้อมูลเพิ่ม → **ตอบกลับเร็ว** (ถ้าเงียบนานจะถูกปิดคำขอ)
- ระหว่างรอ แอป**ยังใช้งานได้** (แค่ยังมีหน้าเตือน) — หรือจะคงโหมด Testing จนผ่านก็ได้
- ผ่านแล้ว: หน้าเตือนหาย + refresh token ถาวร → **เอา `prompt:'consent'` ออกจาก `src/auth.ts` ได้** (ตอนนี้ใส่ไว้เพื่อให้ได้ refresh token — ดู CR-WPN-021/022)

---

## สรุปสั้น

```
มี custom domain? ──no──▶ ทำ domain ก่อน (เฟส 3) แล้วค่อยกลับมา
      │ yes
      ▼
verify domain (Search Console · TXT ที่ Cloudflare)
      ▼
ตั้ง consent screen (home/privacy/terms = custom domain)
      ▼
ประกาศ scope + เหตุผล  →  อัดวิดีโอ demo  →  Publish + Submit
      ▼
รอ Google review (ตอบอีเมลเร็ว) → ผ่าน → เอา prompt:'consent' ออกได้
```

> ถ้ายังไม่พร้อมทำ domain/วิดีโอ — **อยู่โหมด Testing + เพิ่ม test users** ก็ใช้งานได้เลย (ข้อ 0 ทางเลือก ก.)
