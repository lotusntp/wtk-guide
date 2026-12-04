import { cardPhoto } from '../data/cardMedia'
import { asset } from './asset'

/** Supplied card photo for an equipment card, else the category SVG. */
export const equipPhoto = (id: string, category: string) => cardPhoto('cards', id) ?? asset(`assets/cards/${category}.svg`)
