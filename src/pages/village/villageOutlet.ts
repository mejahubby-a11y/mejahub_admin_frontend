import { useOutletContext } from 'react-router-dom'
import type { House, Village } from '@/api/villages'

/** What the village layout hands to the pages inside `/v/:villageId`. */
export interface VillageOutlet {
  village: Village
  houses: House[]
  /** Owner only: opens the panel that turns houses on and off. */
  openHouses: () => void
}

export function useVillageOutlet(): VillageOutlet {
  return useOutletContext<VillageOutlet>()
}
