import type { General } from '../data/types'

/** Lowercase, strip spaces and Thai tone marks so "ขงเบ้ง" ≈ "ขงเบง" and "Zhuge Liang" ≈ "zhugeliang". */
export const normalize = (s: string) => s.toLowerCase().normalize('NFC').replace(/[\s่-์'’.-]/g, '')

export function matchGeneral(g: General, q: string): boolean {
  const n = normalize(q)
  if (!n) return true
  return [g.nameTh, g.nameEn, ...g.aliases, ...g.skills.map((s) => s.nameTh)].some((t) => normalize(t).includes(n))
}

