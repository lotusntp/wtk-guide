import type { Role } from './types'

const base = { edition: 'standard' as const }

export const roles: Role[] = [
  {
    ...base,
    id: 'emperor',
    nameTh: 'จักรพรรดิ',
    nameEn: 'Emperor (Lord)',
    color: 'gold',
    image: 'assets/roles/emperor.webp',
    imageAlt: 'ภาพจักรพรรดินั่งบนบัลลังก์มังกรทอง',
    tagline: 'ผู้เดียวที่เปิดเผยตัวตั้งแต่เริ่ม',
    goal: 'กำจัดกบฏและผู้ทรยศทั้งหมด',
    points: [
      'เปิดการ์ดบทบาทตั้งแต่ต้นเกม ทุกคนรู้ว่าคุณคือใคร',
      'ได้พลังชีวิตสูงสุด +1 จากค่าบนการ์ดขุนพล',
      'รักษาชีวิตให้รอด และค่อย ๆ อ่านว่าใครคือผู้ภักดี',
      'ถ้าลงมือกำจัดผู้ภักดีเอง ต้องทิ้งการ์ดบนมือและอุปกรณ์ทั้งหมด',
    ],
    source: [{ id: 'ltk-standard' }, { id: 'bgg-standard' }],
    verificationStatus: 'partial',
    verificationNote: 'ชื่อบทบาทภาษาไทยยืนยันจากหน้าสินค้า Lanlalen; รายละเอียดโบนัสพลังชีวิตอ้างอิงกติกาต้นฉบับ',
  },
  {
    ...base,
    id: 'loyalist',
    nameTh: 'ผู้ภักดี',
    nameEn: 'Loyalist',
    color: 'blue',
    image: 'assets/roles/loyalist.webp',
    imageAlt: 'ภาพขุนพลถือโล่ยืนปกป้องจักรพรรดิ',
    tagline: 'โล่ของจักรพรรดิ',
    goal: 'ปกป้องจักรพรรดิ และกำจัดกบฏกับผู้ทรยศ',
    points: [
      'ถ้าจักรพรรดิเสียชีวิต เกมจบและผู้ภักดีแพ้ทันที',
      'ถึงตัวเองตายไปก่อน แต่ถ้าจักรพรรดิชนะ ผู้ภักดีก็ชนะด้วย',
      'ต้องพิสูจน์ความภักดีด้วยการกระทำ เพราะจักรพรรดิไม่รู้ว่าคุณเป็นใคร',
    ],
    source: [{ id: 'ltk-standard' }, { id: 'bgg-standard' }],
    verificationStatus: 'partial',
  },
  {
    ...base,
    id: 'rebel',
    nameTh: 'กบฏ',
    nameEn: 'Rebel',
    color: 'red',
    image: 'assets/roles/rebel.webp',
    imageAlt: 'ภาพกองทัพกบฏถืออาวุธบุกตะลุย',
    tagline: 'โค่นบัลลังก์ให้จงได้',
    goal: 'กำจัดจักรพรรดิ',
    points: [
      'ไม่จำเป็นต้องรอดจนจบเกม ขอแค่จักรพรรดิตาย กบฏทุกคนชนะ',
      'ข้อยกเว้น: ถ้าจักรพรรดิตายขณะที่เหลือผู้ทรยศรอดเพียงคนเดียว ผู้ทรยศชนะแทน',
      'ใครกำจัดกบฏได้ (แม้แต่กบฏด้วยกัน) ได้จั่วการ์ด 3 ใบเป็นรางวัล',
    ],
    source: [{ id: 'ltk-standard' }, { id: 'bgg-standard' }],
    verificationStatus: 'partial',
  },
  {
    ...base,
    id: 'renegade',
    nameTh: 'ผู้ทรยศ',
    nameEn: 'Renegade (Spy)',
    color: 'purple',
    image: 'assets/roles/renegade.webp',
    imageAlt: 'ภาพขุนพลลึกลับยืนอยู่ในเงามืด',
    tagline: 'คนสุดท้ายที่ยืนอยู่',
    goal: 'เป็นผู้รอดชีวิตเพียงคนเดียว',
    points: [
      'ต้องให้จักรพรรดิรอดไว้ก่อน จนผู้เล่นอื่นถูกกำจัดหมด',
      'แล้วจึงกำจัดจักรพรรดิเป็นคนสุดท้าย (ดวล 1 ต่อ 1)',
      'ถ้าจักรพรรดิตายเร็วเกินไป กบฏชนะ ผู้ทรยศแพ้ทันที',
      'เล่นยากที่สุด: ต้องช่วยฝ่ายที่กำลังแพ้ให้สมดุล โดยไม่ให้ใครจับได้',
    ],
    source: [{ id: 'ltk-standard' }, { id: 'bgg-standard' }],
    verificationStatus: 'partial',
  },
]

export const roleById = Object.fromEntries(roles.map((r) => [r.id, r])) as Record<Role['id'], Role>
