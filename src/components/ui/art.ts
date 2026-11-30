import barn from '@/assets/art/barn.webp'
import hero from '@/assets/art/hero.webp'
import market from '@/assets/art/market.webp'
import meadow from '@/assets/art/meadow.webp'
import tavern from '@/assets/art/tavern.webp'
import workshop from '@/assets/art/workshop.webp'
import cashHouse from '@/assets/art/houses/cash.webp'
import catalogHouse from '@/assets/art/houses/catalog.webp'
import ordersHouse from '@/assets/art/houses/orders.webp'
import pantryHouse from '@/assets/art/houses/pantry.webp'
import peopleHouse from '@/assets/art/houses/people.webp'

/** Art from the Stitch project (vault APP-SCREENS). Never link Stitch URLs. */
export const art = { hero, meadow }

export type BusinessType = 'food' | 'shop' | 'services' | 'warehouse' | 'other'

/** Scene per business type: onboarding cards and village cards in the cabinet. */
export const businessArt: Record<BusinessType, string> = {
  food: tavern,
  shop: market,
  services: workshop,
  warehouse: barn,
  other: meadow,
}

/** Isolated house per дом key; дома without their own art use the catalog house. */
const HOUSE_ART: Record<string, string> = {
  catalog: catalogHouse,
  orders: ordersHouse,
  cash: cashHouse,
  people: peopleHouse,
  pantry: pantryHouse,
}

export function houseArt(key: string): string {
  return HOUSE_ART[key] ?? catalogHouse
}
