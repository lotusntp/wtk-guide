export function seatDistance(from: number, to: number, seats: number): number {
  const d = Math.abs(from - to)
  return Math.min(d, seats - d)
}

export interface AttackInput {
  seats: number
  from: number
  to: number
  weaponRange: number
  /** attacker has -1 horse */
  minusHorse: boolean
  /** target has +1 horse */
  plusHorse: boolean
}

export function attackCheck(i: AttackInput) {
  const base = seatDistance(i.from, i.to, i.seats)
  const final = Math.max(1, base - (i.minusHorse ? 1 : 0) + (i.plusHorse ? 1 : 0))
  const canAttack = i.from !== i.to && final <= i.weaponRange
  const parts = [`ระยะตามที่นั่ง ${base}`]
  if (i.minusHorse) parts.push('ม้า −1 ของผู้โจมตี −1')
  if (i.plusHorse) parts.push('ม้า +1 ของเป้าหมาย +1')
  const reason = canAttack
    ? `ระยะสุทธิ ${final} ≤ ระยะโจมตี ${i.weaponRange} → โจมตีได้`
    : `ระยะสุทธิ ${final} > ระยะโจมตี ${i.weaponRange} → โจมตีไม่ถึง`
  return { base, final, canAttack, explanation: `${parts.join(', ')} = ${final}. ${reason}` }
}
