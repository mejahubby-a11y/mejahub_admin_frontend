import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { BusinessType } from '@/components/ui'

export type { BusinessType }

export interface Village {
  id: string
  name: string
  city: string
  business_type: BusinessType
  role: 'owner' | 'staff' | 'viewer'
  member_count: number
  created_at: string
}

export interface House {
  key: string
  title: string
  description: string
  always: boolean
}

export interface CatalogHouse extends House {
  recommended: boolean
  types: BusinessType[]
}

export interface VillageDraft {
  name: string
  city: string
  business_type: BusinessType
  houses: string[]
}

export const VILLAGES_KEY = ['villages'] as const

export function useVillages() {
  return useQuery({
    queryKey: VILLAGES_KEY,
    queryFn: async (): Promise<Village[]> => {
      const { data } = await api.get<{ villages: Village[] }>('/api/v1/villages')
      return data.villages
    },
  })
}

export function useVillage(villageId: string) {
  return useQuery({
    queryKey: [...VILLAGES_KEY, villageId],
    queryFn: async (): Promise<Village> => {
      const { data } = await api.get<Village>(`/api/v1/villages/${villageId}`)
      return data
    },
  })
}

export function useVillageHouses(villageId: string) {
  return useQuery({
    queryKey: [...VILLAGES_KEY, villageId, 'houses'],
    queryFn: async (): Promise<House[]> => {
      const { data } = await api.get<{ houses: House[] }>(`/api/v1/villages/${villageId}/houses`)
      return data.houses
    },
  })
}

export function useHouseCatalog(type: BusinessType | null) {
  return useQuery({
    queryKey: ['houses', 'catalog', type],
    enabled: type !== null,
    staleTime: Infinity,
    queryFn: async (): Promise<CatalogHouse[]> => {
      const { data } = await api.get<{ houses: CatalogHouse[] }>('/api/v1/houses/catalog', {
        params: { type },
      })
      return data.houses
    },
  })
}

/** Owner only: replaces the set of enabled houses of a village. */
export function useSaveHouses(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (keys: string[]): Promise<House[]> => {
      const { data } = await api.put<{ houses: House[] }>(`/api/v1/villages/${villageId}/houses`, {
        houses: keys,
      })
      return data.houses
    },
    onSuccess: (houses) => queryClient.setQueryData([...VILLAGES_KEY, villageId, 'houses'], houses),
  })
}

/**
 * Creates the village, then saves the chosen houses. If the village already
 * exists (a previous attempt failed on the houses step) pass its id to skip
 * creating a duplicate.
 */
export function useBuildVillage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      draft,
      existingId,
      onCreated,
    }: {
      draft: VillageDraft
      existingId: string | null
      onCreated: (id: string) => void
    }): Promise<string> => {
      let id = existingId
      if (id === null) {
        const { data } = await api.post<Village>('/api/v1/villages', {
          name: draft.name,
          city: draft.city,
          business_type: draft.business_type,
        })
        id = data.id
        onCreated(id)
      }
      await api.put(`/api/v1/villages/${id}/houses`, { houses: draft.houses })
      return id
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: VILLAGES_KEY }),
  })
}
