import type { PlayerSetup } from './types'

const meta = {
  edition: 'standard' as const,
  source: [{ id: 'ltk-standard' as const }],
  verificationStatus: 'partial' as const,
  verificationNote: 'ตารางนี้ตรงกับกติกามาตรฐานต้นฉบับ รอเทียบกับตารางในคู่มือภาษาไทย',
}

/** หน้าสินค้าไทยระบุ 3–10 คน แต่การแบ่งบทบาทของ 3 คนยังไม่มีข้อมูลยืนยัน */
export const supportedPlayerCounts = { min: 3, max: 10 }

export const playerSetups: PlayerSetup[] = [
  { ...meta, players: 4, emperor: 1, loyalist: 1, rebel: 1, renegade: 1 },
  { ...meta, players: 5, emperor: 1, loyalist: 1, rebel: 2, renegade: 1 },
  { ...meta, players: 6, emperor: 1, loyalist: 1, rebel: 3, renegade: 1 },
  { ...meta, players: 7, emperor: 1, loyalist: 2, rebel: 3, renegade: 1 },
  { ...meta, players: 8, emperor: 1, loyalist: 2, rebel: 4, renegade: 1 },
  { ...meta, players: 9, emperor: 1, loyalist: 3, rebel: 4, renegade: 1 },
  { ...meta, players: 10, emperor: 1, loyalist: 3, rebel: 4, renegade: 2 },
]

export function setupFor(players: number): PlayerSetup | undefined {
  return playerSetups.find((s) => s.players === players)
}

export const setupSteps = [
  { title: 'เลือกจำนวนผู้เล่น', text: 'นับจำนวนคนในวง กล่องไทยระบุว่าเล่นได้ 3–10 คน (แนะนำ 5–8 คนเพื่อความสนุก)', icon: 'Users' },
  { title: 'จัดเตรียมการ์ดบทบาท', text: 'หยิบการ์ดบทบาทตามตารางด้านล่างให้พอดีกับจำนวนผู้เล่น ต้องมีจักรพรรดิ 1 ใบเสมอ', icon: 'Layers' },
  { title: 'แจกการ์ดบทบาท', text: 'สับแล้วแจกคว่ำคนละ 1 ใบ แอบดูของตัวเอง ห้ามให้ใครเห็น', icon: 'EyeOff' },
  { title: 'เปิดเผยจักรพรรดิ', text: 'ผู้ที่ได้จักรพรรดิเปิดการ์ดหงายทันที จักรพรรดิจะเป็นผู้เริ่มเล่นคนแรก', icon: 'Crown' },
  { title: 'เลือกขุนพล', text: 'จักรพรรดิเลือกขุนพล 1 จาก 5 ตัว ได้แก่ขุนพลจักรพรรดิ 3 ตัวที่เลือกได้เสมอ (โจโฉ เล่าปี่ ซุนกวน) และอีก 2 ตัวที่สุ่มได้ แล้วเปิดให้ทุกคนเห็น จากนั้นผู้เล่นคนอื่นเลือกขุนพลจากตัวเลือกที่สุ่มได้ (จำนวนตัวเลือกดูในคู่มือ)', icon: 'Swords' },
  { title: 'เตรียมพลังชีวิต', text: 'ตั้งพลังชีวิตตามเลขบนการ์ดขุนพล จักรพรรดิได้ +1 ตามกติกาต้นฉบับ', icon: 'Heart' },
  { title: 'แจกการ์ดเริ่มต้น', text: 'สับกองการ์ดพิชัยยุทธ แจกคนละ 4 ใบ', icon: 'Hand' },
  { title: 'เริ่มเล่น', text: 'จักรพรรดิเริ่มเทิร์นแรก แล้วเล่นวนตามเข็มนาฬิกา (ตรวจทิศทางในคู่มือไทย)', icon: 'Play' },
] as const

export const setupStepsStatus = {
  verificationStatus: 'partial' as const,
  note: 'จำนวนตัวเลือกขุนพลต่อคน, โบนัสพลังชีวิต +1 ของจักรพรรดิ, การแบ่งบทบาทเมื่อเล่น 3 คน และทิศทางการเล่น ยังรอเทียบคู่มือไทย',
}
