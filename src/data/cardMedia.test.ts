import { describe, expect, it } from 'vitest'
import { atPublisher, cardPhoto, generalClips, publisherEmbed, restoredGeneralCardCodes, strategyClips } from './cardMedia'
import { generals } from './generals'
import { cards } from './cards'

describe('official card references', () => {
  it('has a restored full-card image and distinct printed ID for every general', () => {
    expect(Object.keys(restoredGeneralCardCodes).sort()).toEqual(generals.map((g) => g.id).sort())
    const cardCodes = Object.values(restoredGeneralCardCodes)
    expect(new Set(cardCodes).size).toBe(generals.length)
    for (const g of generals) {
      expect(cardPhoto('generals', g.id)).toContain(`${g.id}.webp`)
      expect(restoredGeneralCardCodes[g.id]).toMatch(new RegExp(`^${g.faction.toUpperCase()} \\d{3}$`))
    }
  })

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
