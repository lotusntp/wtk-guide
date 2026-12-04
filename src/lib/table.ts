import type { RoleId } from '../data/types'

/** One seat at the round table, as set up by the Game Master. */
export interface Seat {
  id: string
  /** real-world name of the person sitting here (optional) */
  playerName?: string
  /** '' = ยังไม่เลือกขุนพล */
  generalId: string
  /** null = ยังไม่กำหนดบทบาท */
  role: RoleId | null
  alive: boolean
  hp: number
  maxHp: number
  /** weapon card id, or null when unarmed */
  weapon: string | null
  /** armor card id, or null */
  armor?: string | null
  /** which +1 / −1 horse card is equipped (photo id), when known */
  plusHorseId?: string | null
  minusHorseId?: string | null
  /** +1 horse: others see this player 1 further */
  plusHorse: boolean
  /** −1 horse: this player sees others 1 closer */
  minusHorse: boolean
}

/** Generals whose skills change distance or range (standard edition). */
const MASHU = new Set(['machao']) // ทหารม้า: ระยะที่มองผู้อื่น −1
const QICAI = new Set(['huangyueying']) // ผู้วิเศษ: การ์ดอุบายไม่จำกัดระยะ
const QIANXUN = new Set(['luxun']) // อ่อนน้อมถ่อมตน: ไม่โดนลอบขโมย

/** Seat distance counting only living players, the shorter way round. */
export function seatDistance(seats: Seat[], fromId: string, toId: string): number | null {
  const alive = seats.filter((s) => s.alive)
  const a = alive.findIndex((s) => s.id === fromId)
  const b = alive.findIndex((s) => s.id === toId)
  if (a < 0 || b < 0) return null
  const d = Math.abs(a - b)
  return Math.min(d, alive.length - d)
}

export interface Reach {
  targetId: string
  seatDist: number
  /** distance after horses and skills */
  dist: number
  canAttack: boolean
  canSteal: boolean
  notes: string[]
}

/** Who `fromId` can reach with Attack (weapon range) and Steal (distance 1). */
export function reachFrom(seats: Seat[], fromId: string, weaponRange: (weaponId: string | null) => number): Reach[] {
  const me = seats.find((s) => s.id === fromId)
  if (!me || !me.alive) return []
  const range = weaponRange(me.weapon)
  return seats
    .filter((t) => t.alive && t.id !== fromId)
    .map((t) => {
      const seatDist = seatDistance(seats, fromId, t.id)!
      const notes: string[] = []
      let dist = seatDist
      if (me.minusHorse) { dist -= 1; notes.push('ม้า −1 ของผู้โจมตี') }
      if (MASHU.has(me.generalId)) { dist -= 1; notes.push('ทักษะทหารม้า −1') }
      if (t.plusHorse) { dist += 1; notes.push('ม้า +1 ของเป้าหมาย') }
      dist = Math.max(1, dist)
      const canAttack = dist <= range
      let canSteal = dist <= 1 || QICAI.has(me.generalId)
      if (QICAI.has(me.generalId) && dist > 1) notes.push('ผู้วิเศษ: ลอบขโมยได้ไม่จำกัดระยะ')
      if (QIANXUN.has(t.generalId)) { canSteal = false; notes.push('เป้าหมายมีอ่อนน้อมถ่อมตน: ลอบขโมยไม่ได้') }
      return { targetId: t.id, seatDist, dist, canAttack, canSteal, notes }
    })
}

/** Next living seat after `id`, going round the table. */
export function nextAlive(seats: Seat[], id: string): string {
  const i = seats.findIndex((s) => s.id === id)
  for (let k = 1; k <= seats.length; k++) {
    const s = seats[(i + k) % seats.length]
    if (s.alive) return s.id
  }
  return id
}
