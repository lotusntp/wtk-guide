import { describe, expect, it } from 'vitest'
import { scenarios } from '../data/scenarios'
import { generals } from '../data/generals'
import { cards } from '../data/cards'
import { playerSetups } from '../data/playerSetup'
import { evaluate, killConsequence, type SimPlayer } from './victory'
import { attackCheck, seatDistance } from './distance'

const run = (id: string) => {
  const sc = scenarios.find((s) => s.id === id)!
  return evaluate(sc.players)
}

describe('victory conditions – preset scenarios', () => {
  it('1. emperor dead, loyalist alive → rebels win', () => {
    const o = run('emperor-dies-loyalist-alive')
    expect(o.status).toBe('ended')
    if (o.status === 'ended') {
      expect(o.winners).toEqual(['rebel'])
      expect(o.losers).toContain('loyalist')
      expect(o.losers).toContain('renegade')
    }
  })
  it('2. all loyalists dead but emperor wins', () => {
    const o = run('loyalists-dead-emperor-wins')
    expect(o.status === 'ended' && o.winners).toEqual(['emperor', 'loyalist'])
  })
  it('3. rebels dead, renegade alive → ongoing', () => {
    expect(run('rebels-dead-renegade-alive').status).toBe('ongoing')
  })
  it('4. renegade kills emperor while others alive → rebels win', () => {
    const o = run('renegade-kills-emperor-early')
    expect(o.status === 'ended' && o.winners).toEqual(['rebel'])
  })
  it('5. 1v1 emperor vs renegade → ongoing', () => {
    expect(run('renegade-duel').status).toBe('ongoing')
  })
  it('6. renegade kills emperor last → renegade wins', () => {
    const o = run('renegade-wins')
    expect(o.status === 'ended' && o.winners).toEqual(['renegade'])
  })
  it('7. renegade dies early → ongoing', () => {
    expect(run('renegade-dies').status).toBe('ongoing')
  })
})

describe('victory conditions – edge cases', () => {
  const mk = (spec: [string, SimPlayer['role'], boolean][]): SimPlayer[] => spec.map(([n, r, a]) => ({ id: n, name: n, role: r, alive: a }))
  it('rebels win even when all rebels are dead', () => {
    const o = evaluate(mk([['E', 'emperor', false], ['L', 'loyalist', true], ['R', 'rebel', false]]))
    expect(o.status === 'ended' && o.winners).toEqual(['rebel'])
  })
  it('two renegades: emperor dies with both renegades alive → rebels win', () => {
    const o = evaluate(mk([['E', 'emperor', false], ['N1', 'renegade', true], ['N2', 'renegade', true], ['R', 'rebel', false]]))
    expect(o.status === 'ended' && o.winners).toEqual(['rebel'])
  })
  it('emperor alone survives → emperor wins', () => {
    const o = evaluate(mk([['E', 'emperor', true], ['R', 'rebel', false], ['N', 'renegade', false]]))
    expect(o.status === 'ended' && o.winners).toEqual(['emperor'])
  })
  it('kill rewards', () => {
    expect(killConsequence('loyalist', 'rebel')).toMatch(/3 ใบ/)
    expect(killConsequence('emperor', 'loyalist')).toMatch(/ทิ้ง/)
    expect(killConsequence('rebel', 'loyalist')).toMatch(/ไม่มี/)
  })
})

describe('distance', () => {
  it('seat distance on a ring of 6', () => {
    expect(seatDistance(0, 1, 6)).toBe(1)
    expect(seatDistance(0, 3, 6)).toBe(3)
    expect(seatDistance(0, 5, 6)).toBe(1)
  })
  it('attack check with horses', () => {
    expect(attackCheck({ seats: 6, from: 0, to: 2, weaponRange: 1, minusHorse: true, plusHorse: false }).canAttack).toBe(true)
    expect(attackCheck({ seats: 6, from: 0, to: 1, weaponRange: 1, minusHorse: false, plusHorse: true }).canAttack).toBe(false)
    expect(attackCheck({ seats: 6, from: 0, to: 3, weaponRange: 3, minusHorse: false, plusHorse: false }).canAttack).toBe(true)
  })
})

describe('data integrity', () => {
  it('has 27 standard generals with unique ids', () => {
    expect(generals).toHaveLength(27)
    expect(new Set(generals.map((g) => g.id)).size).toBe(27)
  })
  it('faction counts 7/7/8/5', () => {
    const c = (f: string) => generals.filter((g) => g.faction === f).length
    expect([c('wei'), c('shu'), c('wu'), c('qun')]).toEqual([7, 7, 8, 5])
  })
  it('uses card-face name จูกัดเหลียง with ขงเบ้ง as alias', () => {
    const z = generals.find((g) => g.id === 'zhugeliang')!
    expect(z.nameTh).toBe('จูกัดเหลียง')
    expect(z.aliases).toContain('ขงเบ้ง')
  })
  it('has 12 trick card types', () => {
    expect(cards.filter((c) => c.category === 'trick')).toHaveLength(12)
  })
  it('role tables add up', () => {
    for (const s of playerSetups) expect(s.emperor + s.loyalist + s.rebel + s.renegade).toBe(s.players)
  })
})
