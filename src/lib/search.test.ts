import { describe, expect, it } from 'vitest'
import { generals } from '../data/generals'
import { matchGeneral } from './search'

const find = (q: string) => generals.filter((g) => matchGeneral(g, q)).map((g) => g.id)

describe('general search', () => {
  it('matches Thai card name', () => expect(find('กวนอู')).toEqual(['guanyu']))
  it('matches alias ขงเบ้ง to จูกัดเหลียง', () => expect(find('ขงเบ้ง')).toContain('zhugeliang'))
  it('ignores tone marks and spaces', () => expect(find('ขงเบง')).toContain('zhugeliang'))
  it('matches English with any spacing/case', () => expect(find('zhao yun')).toContain('zhaoyun'))
  it('matches by skill name', () => expect(find('คำราม')).toContain('zhangfei'))
  it('empty query matches all', () => expect(find('  ')).toHaveLength(27))
})
