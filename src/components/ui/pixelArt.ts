import elder from '@/assets/pixel/elder.webp'
import logo from '@/assets/pixel/logo.png'
import traveller from '@/assets/pixel/traveller.png'
import cashHouse from '@/assets/pixel/houses/cash.webp'
import catalogHouse from '@/assets/pixel/houses/catalog.webp'
import constructionSite from '@/assets/pixel/houses/construction.webp'
import ordersHouse from '@/assets/pixel/houses/orders.webp'
import pantryHouse from '@/assets/pixel/houses/pantry.webp'
import peopleHouse from '@/assets/pixel/houses/people.webp'
import recipesHouse from '@/assets/pixel/houses/recipes.webp'
import foodVillage from '@/assets/pixel/villages/food.webp'
import otherVillage from '@/assets/pixel/villages/other.webp'
import servicesVillage from '@/assets/pixel/villages/services.webp'
import shopVillage from '@/assets/pixel/villages/shop.webp'
import warehouseVillage from '@/assets/pixel/villages/warehouse.webp'
import type { BusinessType } from './art'

/** Pixel sprites shared with the landing (mejahub_frontend public/img/landing). */
export const pixelArt = { logo, elder, traveller, constructionSite }

/** Top-down compound per business type: onboarding, cabinet save slots. */
export const villageSprite: Record<BusinessType, string> = {
  food: foodVillage,
  shop: shopVillage,
  services: servicesVillage,
  warehouse: warehouseVillage,
  other: otherVillage,
}

const HOUSE_SPRITE: Record<string, string> = {
  catalog: catalogHouse,
  orders: ordersHouse,
  cash: cashHouse,
  people: peopleHouse,
  pantry: pantryHouse,
  recipes: recipesHouse,
}

/** Top-down house per дом key; a дом without its own sprite yet is a construction site. */
export function houseSprite(key: string): string {
  return HOUSE_SPRITE[key] ?? constructionSite
}

/** True when the дом has its own sprite (not the construction site). */
export function hasHouseSprite(key: string): boolean {
  return key in HOUSE_SPRITE
}
