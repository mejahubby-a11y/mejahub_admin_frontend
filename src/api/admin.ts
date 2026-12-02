import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { BusinessType } from '@/components/ui'

export type SubscriptionPlan = 'trial' | 'start' | 'business'
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'cancelled'
export type BanFilter = 'all' | 'active' | 'banned'

export interface AdminSubscription {
  plan: SubscriptionPlan
  status: SubscriptionStatus
  current_period_end: string
}

export interface AdminVillage {
  id: string
  name: string
  city: string
  business_type: BusinessType
  owner: { id: string; email: string; name: string }
  member_count: number
  banned_at: string | null
  ban_reason: string
  subscription: AdminSubscription | null
  created_at: string
}

export interface AdminVillageDetail extends AdminVillage {
  members: { user_id: string; email: string; name: string; role: 'owner' | 'staff' | 'viewer' }[]
  houses: string[]
}

export interface VillageQuery {
  q: string
  status: BanFilter
  subscription: SubscriptionStatus | ''
  offset: number
}

export const PAGE_SIZE = 50

const ADMIN_KEY = ['admin', 'villages'] as const

/** Every business on the platform, filtered and paged on the server. */
export function useAdminVillages(query: VillageQuery) {
  return useQuery({
    queryKey: [...ADMIN_KEY, 'list', query],
    queryFn: async () => {
      const params: Record<string, string | number> = {
        status: query.status,
        limit: PAGE_SIZE,
        offset: query.offset,
      }
      if (query.q.trim()) params.q = query.q.trim()
      if (query.subscription) params.subscription = query.subscription
      const { data } = await api.get<{ villages: AdminVillage[]; total: number }>(
        '/api/v1/admin/villages',
        { params }
      )
      return data
    },
    placeholderData: keepPreviousData,
  })
}

export function useAdminVillage(id: string | null) {
  return useQuery({
    queryKey: [...ADMIN_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await api.get<AdminVillageDetail>(`/api/v1/admin/villages/${id}`)
      return data
    },
    enabled: id !== null,
  })
}

/** After any change: refresh the list and the open card. */
function useVillageMutation<Body>(request: (id: string, body: Body) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Body }) => request(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
  })
}

export function useBanVillage() {
  return useVillageMutation((id, reason: string) =>
    api.post(`/api/v1/admin/villages/${id}/ban`, { reason })
  )
}

export function useUnbanVillage() {
  return useVillageMutation((id, _body: null) => api.post(`/api/v1/admin/villages/${id}/unban`))
}

export function useUpdateSubscription() {
  return useVillageMutation((id, body: AdminSubscription) =>
    api.put(`/api/v1/admin/villages/${id}/subscription`, body)
  )
}
