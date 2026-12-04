import type { RoleId } from '../data/types'

export interface SimPlayer {
  id: string
  name: string
  role: RoleId
  alive: boolean
}

export type Outcome =
  | { status: 'ongoing'; reason: string; needs: string[] }
  | { status: 'ended'; winners: RoleId[]; losers: RoleId[]; reason: string }

const ALL: RoleId[] = ['emperor', 'loyalist', 'rebel', 'renegade']
const present = (ps: SimPlayer[]) => ALL.filter((r) => ps.some((p) => p.role === r))

/**
 * เงื่อนไขจบเกมตามกติกามาตรฐาน:
 * 1) จักรพรรดิตาย → ถ้าผู้รอดเหลือ "ผู้ทรยศ" คนเดียว ผู้ทรยศชนะ; ไม่เช่นนั้นกบฏชนะ (แม้กบฏตายหมดแล้ว)
 * 2) จักรพรรดิยังอยู่ และกบฏ + ผู้ทรยศตายหมด → จักรพรรดิและผู้ภักดีชนะ (รวมผู้ภักดีที่ตายแล้ว)
 * 3) อย่างอื่น เกมดำเนินต่อ
 */
export function evaluate(players: SimPlayer[]): Outcome {
  const emperor = players.find((p) => p.role === 'emperor')
  if (!emperor) return { status: 'ongoing', reason: 'ยังไม่มีจักรพรรดิในวง', needs: [] }
  const alive = players.filter((p) => p.alive)
  const roles = present(players)
  const losersOf = (w: RoleId[]) => roles.filter((r) => !w.includes(r))

  if (!emperor.alive) {
    if (alive.length === 1 && alive[0].role === 'renegade') {
      return {
        status: 'ended',
        winners: ['renegade'],
        losers: losersOf(['renegade']),
        reason: 'จักรพรรดิถูกกำจัดเป็นคนสุดท้าย และเหลือผู้ทรยศรอดเพียงคนเดียว → ผู้ทรยศชนะ',
      }
    }
    const extra = alive.some((p) => p.role === 'renegade')
      ? ' ผู้ทรยศยังมีชีวิตแต่ไม่ใช่ผู้รอดคนเดียว จึงแพ้'
      : ''
    const rebelsDead = players.filter((p) => p.role === 'rebel').every((p) => !p.alive)
    return {
      status: 'ended',
      winners: ['rebel'],
      losers: losersOf(['rebel']),
      reason: `จักรพรรดิเสียชีวิตขณะที่ยังมีผู้อื่นนอกจากผู้ทรยศรอดอยู่ → กบฏชนะ${rebelsDead ? ' (แม้กบฏจะเสียชีวิตหมดแล้วก็ตาม)' : ''}.${extra}`,
    }
  }

  const enemies = alive.filter((p) => p.role === 'rebel' || p.role === 'renegade')
  if (enemies.length === 0) {
    const deadLoyal = players.some((p) => p.role === 'loyalist' && !p.alive)
    return {
      status: 'ended',
      winners: ['emperor', 'loyalist'].filter((r) => roles.includes(r as RoleId)) as RoleId[],
      losers: losersOf(['emperor', 'loyalist']),
      reason: `กบฏและผู้ทรยศถูกกำจัดหมด จักรพรรดิยังมีชีวิต → จักรพรรดิและผู้ภักดีชนะ${deadLoyal ? ' (ผู้ภักดีที่ตายไปแล้วก็ชนะด้วย)' : ''}`,
    }
  }

  const needs: string[] = []
  const rebelsAlive = alive.filter((p) => p.role === 'rebel').length
  const renAlive = alive.filter((p) => p.role === 'renegade').length
  needs.push(`ฝ่ายจักรพรรดิต้องกำจัดอีก: กบฏ ${rebelsAlive} คน, ผู้ทรยศ ${renAlive} คน`)
  if (rebelsAlive > 0) needs.push('กบฏต้องกำจัดจักรพรรดิ')
  if (renAlive > 0) {
    const others = alive.length - 1 /* emperor */ - 1 /* this renegade */
    needs.push(`ผู้ทรยศต้องรอให้ผู้เล่นอื่นอีก ${others} คนถูกกำจัดก่อน แล้วจึงกำจัดจักรพรรดิเป็นคนสุดท้าย`)
  }
  return { status: 'ongoing', reason: 'จักรพรรดิยังมีชีวิต และยังมีกบฏหรือผู้ทรยศรอดอยู่', needs }
}

/** รางวัล/บทลงโทษเมื่อกำจัดผู้เล่น (กติกาต้นฉบับ) */
export function killConsequence(killer: RoleId | null, victim: RoleId): string {
  if (victim === 'rebel') return killer ? 'ผู้กำจัดได้จั่วการ์ด 3 ใบ (ใครก็ได้ที่ฆ่ากบฏ แม้เป็นกบฏด้วยกัน)' : 'ไม่มีผู้กำจัด (เช่น ฟ้าลงโทษ) จึงไม่มีใครได้รางวัล'
  if (victim === 'loyalist' && killer === 'emperor') return 'จักรพรรดิต้องทิ้งการ์ดบนมือและอุปกรณ์ทั้งหมด'
  return 'ไม่มีรางวัลหรือบทลงโทษพิเศษ'
}
