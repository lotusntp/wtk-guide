import type { SourceId } from './types'

export interface Source {
  id: SourceId
  title: string
  url?: string
  kind: string
  covers: string
}

export const sources: Record<SourceId, Source> = {
  'thai-equipment-image': {
    id: 'thai-equipment-image',
    title: 'ภาพหน้าการ์ดอุปกรณ์ WTK ภาษาไทยจากผู้ใช้',
    kind: 'ภาพจากผู้ใช้ ยังไม่ได้เทียบกับการ์ดฉบับพิมพ์',
    covers: 'ชื่อ ระยะ และความสามารถของอุปกรณ์ตามภาพ รวมถึงโล่จักรพรรดิ EX และดาบหางปิง EX',
  },
  'thai-card-photo': {
    id: 'thai-card-photo',
    title: 'ภาพถ่ายการ์ดขุนพล WTK Standard Edition ฉบับภาษาไทย',
    kind: 'ภาพถ่ายการ์ดจริงจากผู้ใช้ที่ส่งภาพให้เว็บไซต์',
    covers: 'จูกัดเหลียง (SHU 004), เตียวเสี้ยน (QUN 003) และสุมาอี้ (WEI 002)',
  },
  'lanlalen-product': {
    id: 'lanlalen-product',
    title: 'Lanlalen – WTK: War of the Three Kingdoms ยุทธพิชัยสามก๊ก [TH] (หน้าสินค้า)',
    url: 'https://www.lanlalen.com/product/4180/',
    kind: 'ผู้แปลและจัดจำหน่ายฉบับภาษาไทย',
    covers: 'จำนวนผู้เล่น 3–10 คน, การ์ด 156 ใบ, รายชื่อขุนพล 27 ตัว (Travel 15 + Standard เพิ่ม 12)',
  },
  'lanlalen-ep584': {
    id: 'lanlalen-ep584',
    title: 'Lanlalen EP584: WTK ยุทธพิชัยสามก๊ก [การ์ดขุนพล และการ์ดอุบาย] (YouTube)',
    url: 'https://www.youtube.com/watch?v=VzpBAfn02Mg',
    kind: 'คลิปอธิบายจากผู้จัดจำหน่ายไทย',
    covers: 'ชื่อขุนพลภาษาไทย 27 ตัว ชื่อทักษะ ชื่อการ์ดอุบาย 12 แบบ และกรณีพิเศษต่าง ๆ',
  },
  'ltk-standard': {
    id: 'ltk-standard',
    title: 'กติกามาตรฐานของ Sanguosha / Legends of the Three Kingdoms (ต้นฉบับจีนของ WTK)',
    kind: 'กติกาต้นฉบับ ใช้เทียบเคียงเมื่อยังไม่มีคู่มือไทย',
    covers: 'ลำดับเทิร์น ระยะ รางวัล/บทลงโทษ ความสามารถอาวุธ พลังชีวิตขุนพล',
  },
  'bgg-standard': {
    id: 'bgg-standard',
    title: 'BoardGameGeek – War of the Three Kingdoms: Standard Edition',
    url: 'https://boardgamegeek.com/boardgame/454063/war-of-the-three-kingdoms-standard-edition',
    kind: 'ฐานข้อมูลบอร์ดเกม',
    covers: 'บทบาท 4 แบบ: Lord, Loyalist, Rebel, Spy (Renegade)',
  },
}
