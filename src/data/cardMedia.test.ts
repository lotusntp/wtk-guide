import { describe, expect, it } from 'vitest'
import { atPublisher, cardPhoto, enhancedGeneralCardCodes, generalClips, horsePhotoSamples, publisherEmbed, strategyClips, suppliedCardNames } from './cardMedia'
import { generals } from './generals'
import { cards } from './cards'

describe('official card references', () => {
  it.each([
    ['exnihilo', 'trick'], ['duel', 'trick'], ['barbarians', 'trick'],
    ['negate', 'trick'], ['borrowedsword', 'trick'], ['dismantle', 'trick'],
    ['peachgarden', 'trick'], ['peach', 'basic'], ['steal', 'trick'],
    ['arrows', 'trick'], ['lightning', 'trick'], ['attack', 'basic'], ['dodge', 'basic'],
    ['harvest', 'trick'], ['acedia', 'trick'],
    ['crossbow', 'weapon'], ['doubleswords', 'weapon'], ['axe', 'weapon'], ['eighttrigrams', 'armor'],
    ['greendragon', 'weapon'], ['qinggang', 'weapon'], ['horse-plus', 'horse'], ['horse-minus', 'horse'],
    ['serpentspear', 'weapon'], ['qilinbow', 'weapon'], ['halberd', 'weapon'],
    ['hangpingsword', 'weapon'], ['imperialshield', 'armor'],
  ])('maps the supplied full-card image for %s to the correct category', (id, category) => {
    expect(cards.find((c) => c.id === id)?.category).toBe(category)
    expect(cardPhoto('cards', id)).toContain(`${id}.webp`)
  })

  it('keeps the supplied mounts in the two matching distance groups', () => {
    const plus = horsePhotoSamples['horse-plus'] ?? []
    const minus = horsePhotoSamples['horse-minus'] ?? []
    expect(cards.find((c) => c.id === 'horse-plus')?.horse).toBe('+1')
    expect(cards.find((c) => c.id === 'horse-minus')?.horse).toBe('-1')
    expect(plus.map((sample) => sample.name)).toEqual(['เต็กเลา', 'เจ้าหวงเฟยเตี้ยน'])
    expect(minus.map((sample) => sample.name)).toEqual(['ตี้หลู', 'ต้าหยวน', 'เซ็กเธาว์ (ม้าแดง)'])
    for (const sample of [...plus, ...minus]) {
      expect(cardPhoto('cards', sample.id)).toContain(`${sample.id}.webp`)
    }
  })

  it('shows provisional Thai equipment names only for matching cards with images', () => {
    for (const id of Object.keys(suppliedCardNames)) {
      expect(cards.find((c) => c.id === id)?.nameTh).toBeNull()
      expect(cardPhoto('cards', id)).toContain(`${id}.webp`)
    }
  })

  it('has a full-card image for every gameplay card entry in the guide', () => {
    expect(cards.filter((c) => !cardPhoto('cards', c.id)).map((c) => c.id)).toEqual([])
  })

  it('keeps the two explicitly marked EX cards distinct from the original equipment', () => {
    const exCards = cards.filter((c) => c.ex)
    expect(exCards.map((c) => [c.id, c.category, c.range])).toEqual([
      ['hangpingsword', 'weapon', 2], ['imperialshield', 'armor', undefined],
    ])
    for (const card of exCards) {
      expect(card.source).toEqual([{ id: 'thai-equipment-image' }])
      expect(card.verificationStatus).toBe('partial')
    }
  })

  it('has one distinct restored full-card image code for each general', () => {
    expect(Object.keys(enhancedGeneralCardCodes).sort()).toEqual(generals.map((g) => g.id).sort())
    expect(new Set(Object.values(enhancedGeneralCardCodes)).size).toBe(generals.length)
  })

  it.each(Object.entries(enhancedGeneralCardCodes))(
    'has the matching enhanced full-card image for %s',
    (id, cardCode) => {
      expect(enhancedGeneralCardCodes[id]).toBe(cardCode)
      expect(cardPhoto('generals', id)).toContain(`${id}.webp`)
    },
  )

  it.each([['zhugeliang', 'SHU 004'], ['diaochan', 'QUN 003'], ['simayi', 'WEI 002']])(
    'uses the matching full-card photo and printed source for %s',
    (id, cardCode) => {
      expect(cardPhoto('generals', id)).toContain(`${id}.webp`)
      expect(generals.find((g) => g.id === id)?.source).toContainEqual({ id: 'thai-card-photo', note: cardCode })
    },
  )

  it('maps every general to exactly one chapter', () => {
    expect(Object.keys(generalClips).sort()).toEqual(generals.map((g) => g.id).sort())
    expect(new Set(Object.values(generalClips)).size).toBe(generals.length)
    expect(generalClips.guanyu).toBe(173)
  })

  it('links only strategy cards with an identified chapter', () => {
    expect(Object.keys(strategyClips)).toHaveLength(11)
    expect(Object.keys(strategyClips).every((id) => cards.some((c) => c.id === id && c.category === 'trick'))).toBe(true)
    expect(strategyClips.attack).toBeUndefined()
  })

  it('opens the same video and timestamp in both the player and external link', () => {
    const url = new URL(atPublisher(1955))
    const embed = new URL(publisherEmbed(1955))
    expect(embed.hostname).toBe('www.youtube-nocookie.com')
    expect(embed.pathname).toBe(`/embed/${url.searchParams.get('v')}`)
    expect(url.searchParams.get('t')).toBe('1955s')
    expect(embed.searchParams.get('start')).toBe('1955')
  })
})
