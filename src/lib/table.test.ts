import { describe, expect, it } from 'vitest'
import { nextAlive, reachFrom, seatDistance, type Seat } from './table'

const seat = (id: string, generalId = 'guanyu', extra: Partial<Seat> = {}): Seat => ({
  id, generalId, role: 'rebel', alive: true, hp: 4, maxHp: 4, weapon: null, plusHorse: false, minusHorse: false, ...extra,
})
const range = (w: string | null) => (w === 'axe' ? 3 : w === 'crossbow' ? 1 : 1)

describe('round table distance', () => {
  const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => seat(x))
  it('counts the shorter way round', () => {
    expect(seatDistance(six, 'a', 'b')).toBe(1)
    expect(seatDistance(six, 'a', 'd')).toBe(3)
    expect(seatDistance(six, 'a', 'f')).toBe(1)
  })
  it('skips dead players', () => {
    const t = six.map((s) => (s.id === 'b' ? { ...s, alive: false } : s))
    expect(seatDistance(t, 'a', 'c')).toBe(1)
  })
  it('unarmed reaches only neighbours', () => {
    const r = reachFrom(six, 'a', range)
    expect(r.filter((x) => x.canAttack).map((x) => x.targetId).sort()).toEqual(['b', 'f'])
  })
  it('weapon range 3 reaches everyone at 6 players', () => {
    const t = six.map((s) => (s.id === 'a' ? { ...s, weapon: 'axe' } : s))
    expect(reachFrom(t, 'a', range).every((x) => x.canAttack)).toBe(true)
  })
  it('+1 horse on target puts a neighbour out of reach', () => {
    const t = six.map((s) => (s.id === 'b' ? { ...s, plusHorse: true } : s))
    const b = reachFrom(t, 'a', range).find((x) => x.targetId === 'b')!
    expect(b.dist).toBe(2)
    expect(b.canAttack).toBe(false)
  })
  it('Ma Chao horsemanship stacks with −1 horse', () => {
    const t = six.map((s) => (s.id === 'a' ? { ...s, generalId: 'machao', minusHorse: true } : s))
    const d = reachFrom(t, 'a', range).find((x) => x.targetId === 'd')!
    expect(d.dist).toBe(1)
    expect(d.canAttack).toBe(true)
  })
  it('Lu Xun cannot be stolen from; Huang Yueying steals at any range', () => {
    const t = six.map((s) => (s.id === 'b' ? { ...s, generalId: 'luxun' } : s.id === 'a' ? { ...s, generalId: 'huangyueying' } : s))
    const r = reachFrom(t, 'a', range)
    expect(r.find((x) => x.targetId === 'b')!.canSteal).toBe(false)
    expect(r.find((x) => x.targetId === 'd')!.canSteal).toBe(true)
  })
  it('dead players reach nobody', () => {
    const t = six.map((s) => (s.id === 'a' ? { ...s, alive: false } : s))
    expect(reachFrom(t, 'a', range)).toEqual([])
  })
  it('next turn skips the dead', () => {
    const t = six.map((s) => (s.id === 'b' ? { ...s, alive: false } : s))
    expect(nextAlive(t, 'a')).toBe('c')
    expect(nextAlive(t, 'f')).toBe('a')
  })
})

import { scenarios } from '../data/scenarios'
import { generals } from '../data/generals'
describe('scenario names', () => {
  it('every preset player maps to a general by name or alias', () => {
    for (const sc of scenarios) for (const p of sc.players) {
      expect(generals.some((g) => g.nameTh === p.name || g.aliases.includes(p.name)), p.name).toBe(true)
    }
  })
})
