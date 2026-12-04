export type Edition = 'standard'
export type VerificationStatus = 'verified' | 'partial' | 'pending'

export interface SourceRef {
  /** key in sources table */
  id: SourceId
  /** optional timestamp / page note */
  note?: string
}

export type SourceId = 'lanlalen-product' | 'lanlalen-ep584' | 'ltk-standard' | 'bgg-standard' | 'thai-card-photo' | 'thai-equipment-image'

export interface Verifiable {
  source: SourceRef[]
  edition: Edition
  verificationStatus: VerificationStatus
  /** what is still unconfirmed */
  verificationNote?: string
}

export type RoleId = 'emperor' | 'loyalist' | 'rebel' | 'renegade'

export interface Role extends Verifiable {
  id: RoleId
  nameTh: string
  nameEn: string
  color: 'gold' | 'blue' | 'red' | 'purple'
  image: string
  imageAlt: string
  tagline: string
  goal: string
  points: string[]
}

export type Faction = 'wei' | 'shu' | 'wu' | 'qun'
export type Difficulty = 1 | 2 | 3 | 4 | 5
export type BeginnerTier = 'green' | 'yellow' | 'red'

export interface Skill {
  /** Thai skill name as heard/printed; '' when unknown */
  nameTh: string
  nameEn: string
  lord?: boolean
  passive?: boolean
  description: string
  when: string
  example: string
  nameVerified: boolean
}

export interface General extends Verifiable {
  id: string
  nameTh: string
  nameEn: string
  aliases: string[]
  faction: Faction
  hp: number
  gender: 'male' | 'female'
  skills: Skill[]
  strengths: string
  cautions: string
  difficulty: Difficulty
  tier: BeginnerTier
  tierReasons: string[]
  image: string
}

export type CardCategory = 'basic' | 'trick' | 'weapon' | 'armor' | 'horse'

export interface GameCard extends Verifiable {
  id: string
  nameTh: string | null
  nameEn: string
  category: CardCategory
  delayed?: boolean
  ex?: boolean
  range?: number
  horse?: '+1' | '-1'
  ability: string
  whenToUse: string
  targeting: string
  example: string
  caution: string
  exceptions: string
}

export interface Scenario {
  id: string
  title: string
  description: string
  players: { id: string; name: string; role: RoleId; alive: boolean; hp: number }[]
  /** id of last player to die – matters for renegade */
  lastKilled?: string
}

export interface FaqItem extends Verifiable {
  q: string
  a: string
  example?: string
}

export interface PlayerSetup extends Verifiable {
  players: number
  emperor: number
  loyalist: number
  rebel: number
  renegade: number
}
