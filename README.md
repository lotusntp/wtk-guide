# คู่มือมือใหม่ WTK ยุทธพิชัยสามก๊ก (Standard Edition ภาษาไทย)

เว็บไซต์คู่มือประกอบการเล่นบอร์ดเกม **WTK: War of the Three Kingdoms – ยุทธพิชัยสามก๊ก** ฉบับภาษาไทย สำหรับผู้เล่นมือใหม่
ไม่ใช่เกมออนไลน์ และไม่ใช่เอกสารทางการ (จัดทำโดยแฟนเกม)

**เว็บไซต์:** https://lotusntp.github.io/wtk-guide/

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 3 · Lucide Icons · React Router (HashRouter) · LocalStorage · Vitest
ไม่มี backend / database / login — เป็น static site ทั้งหมด

## ติดตั้งและรัน

```bash
npm install
npm run dev        # เปิดเซิร์ฟเวอร์พัฒนา http://localhost:5173
npm test           # unit tests (เงื่อนไขชนะ, ระยะ, ความครบของข้อมูล)
npm run lint       # oxlint
npm run build      # type-check + build ลง dist/
npm run gen:svg    # สร้างภาพ SVG ต้นฉบับใหม่ (ขุนพล/การ์ด/ภาพสำรอง)
```

## Deploy (ฟรี)

ทุกครั้งที่ push เข้า `main` GitHub Actions (`.github/workflows/deploy.yml`) จะรัน test → build → deploy ขึ้น **GitHub Pages**
ใช้ `base: './'` + HashRouter จึงย้ายไปโฮสต์ static อื่น (Netlify, Cloudflare Pages, Vercel) ได้โดยไม่ต้องแก้โค้ด

## โครงสร้าง

```
src/
  data/        ข้อมูลเกม แยกจาก UI (types.ts, roles, generals, cards, rules, scenarios, faq, playerSetup, sources)
  lib/         victory.ts (คำนวณผลแพ้ชนะ), distance.ts (ระยะโจมตี), asset.ts, *.test.ts
  components/  Layout, UI primitives, icons
  pages/       11 หน้า (หน้าแรก + 9 หัวข้อ + แหล่งอ้างอิง)
public/assets/
  roles/ generals/ cards/ illustrations/ backgrounds/
scripts/gen-svg.mjs
```

ข้อมูลทุกชิ้นมี `source`, `edition` และ `verificationStatus` (`verified` / `partial` / `pending`) ซึ่งแสดงเป็นป้ายบนหน้าเว็บ

## ภาพประกอบ

| ไฟล์ | ที่มา |
|---|---|
| `illustrations/hero.webp`, `roles/*.webp` | สร้างด้วย ChatGPT image generation ตาม art direction ของโปรเจกต์ |
| `generals/*.svg`, `cards/*.svg`, `roles/*.svg` (สำรอง) | SVG ต้นฉบับ สร้างจาก `scripts/gen-svg.mjs` |

ไม่มีภาพการ์ดทางการในเว็บนี้ ภาพขุนพลและการ์ดเป็นภาพสัญลักษณ์ชั่วคราว
**Asset mapping:** ถ้าได้รับอนุญาตให้ใช้ภาพหน้าการ์ดจริง ให้วางไฟล์ทับชื่อเดิม (เช่น `public/assets/generals/guanyu.svg`) หรือแก้ฟิลด์ `image` ใน `src/data/generals.ts` / `cards.ts`
คอมโพเนนต์ `<Img>` มีภาพสำรองเสมอ จึงไม่มี broken image

## แหล่งอ้างอิง

1. หน้าสินค้า Lanlalen – https://www.lanlalen.com/product/4180/ (ผู้เล่น 3–10 คน, การ์ด 156 ใบ, รายชื่อขุนพล 27 ตัว)
2. Lanlalen EP584 – https://www.youtube.com/watch?v=VzpBAfn02Mg (ชื่อขุนพล ชื่อทักษะ และการ์ดอุบายภาษาไทยจากผู้แปล)
3. กติกามาตรฐาน Sanguosha (ต้นฉบับจีนของ WTK) – ใช้เทียบเคียงเมื่อยังไม่มีคู่มือไทยในมือ
4. BoardGameGeek – War of the Three Kingdoms: Standard Edition

ไม่ได้ใช้กติกาจาก WTK Kingdom Wars หรือภาคเสริม Return of the Legends

## ⚠️ ข้อมูลที่ยังต้องตรวจสอบกับคู่มือ/การ์ดจริง

ผู้จัดทำยังไม่มีคู่มือภาษาไทยหรือการ์ดจริงในมือ รายการต่อไปนี้จึงติดป้าย "รอตรวจสอบ":

**การตั้งค่าเกม**
- ตารางแบ่งบทบาท 4–10 คน (ใช้ตารางมาตรฐานต้นฉบับ) และ **การแบ่งบทบาทเมื่อเล่น 3 คน** (กล่องไทยระบุ 3–10 คน แต่ยังไม่พบตาราง)
- จำนวนตัวเลือกขุนพลต่อคน, โบนัสพลังชีวิต +1 ของจักรพรรดิ, ทิศทางการเล่น
- ชื่อทางการของแต่ละช่วงในเทิร์น

**ชื่อขุนพล** — ใช้ตามสารบัญคลิปผู้แปล ซึ่งต่างจากหน้าสินค้าในบางตัว:
- ซุมาอี้ (คลิป) / สุมาอี้ (หน้าสินค้า)
- เอียนสี (คลิป) / เอียนลี (หน้าสินค้า)
- ซุนซางเซียง (คลิป) / ชุนช่างเชียง (หน้าสินค้า)
- ฮัวโต๋ (คลิป) / ฮัวโต้ (หน้าสินค้า)
- ลกซุน (คลิป) / ลกชุน (หน้าสินค้า)
- จูกัดเหลียง (คลิป) / ขงเบ้ง (หน้าสินค้า) → ใช้ จูกัดเหลียง เป็นชื่อหลัก ขงเบ้งเป็น alias

**ชื่อทักษะ** ถอดจากเสียงในคลิป ตัวสะกดต่อไปนี้ยังไม่แน่ใจ: หยั่งรู้ฟ้าดิน, ระเหเร่ร่อน, เชื่อมค่ายทดแทน, องค์หญิงน้อย, ฆ่าเสือมือเปล่า, สาวงามล่มเมือง
ยังไม่ทราบชื่อไทยเลย: ทักษะของจูล่ง (Longdan), ทักษะจักรพรรดิของโจโฉ (Hujia)

**ข้อความทักษะ** ที่คลิปกับกติกาต้นฉบับอาจต่างกัน: ฆ่าเสือมือเปล่า (เคาทู) กรณีแพ้ท้าสู้, ยาสวรรค์ (ฮัวโต๋) ทิ้งอุปกรณ์ได้หรือไม่
พลังชีวิตขุนพลทุกตัวมาจากกติกาต้นฉบับ

**การ์ด** — ชื่อไทยที่ยังไม่พบ: Zhuge Crossbow, Gender Double Swords, Qinggang Sword, Green Dragon Blade, Stone-Cleaving Axe, Sky Scorcher Halberd และชื่อม้าทุกตัว
ตัวสะกดที่ยังไม่แน่ใจ: ถอนสะพาน, ธนูกิเลน, เสบียง (Peach)
จำนวนการ์ดแต่ละชนิดในกล่องไทย และการ์ด EX (ถ้ามี)

**ระดับความยาก/สีมือใหม่** เป็นความเห็นของผู้จัดทำ ไม่ใช่ระดับทางการ

## ลิขสิทธิ์

WTK / ยุทธพิชัยสามก๊ก © Yoka Games แปลและจัดจำหน่ายในไทยโดยลานละเล่น เว็บไซต์นี้เป็นคู่มือแฟนเมด ไม่เกี่ยวข้องกับผู้ผลิต
