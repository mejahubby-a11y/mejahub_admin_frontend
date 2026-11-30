import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { api } from '@/lib/api'

export interface User {
  id: string
  email: string
  name: string
  role: 'customer' | 'admin'
  created_at: string
}

export interface Credentials {
  email: string
  password: string
}

export const ME_KEY = ['auth', 'me'] as const

/** Current user, or null when there is no valid session (401). */
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async (): Promise<User | null> => {
      try {
        const { data } = await api.get<User>('/api/v1/auth/me')
        return data
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) return null
        throw error
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (credentials: Credentials): Promise<User> => {
      const { data } = await api.post<User>('/api/v1/auth/login', credentials)
      return data
    },
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (): Promise<void> => {
      await api.post('/api/v1/auth/logout')
    },
    onSettled: () => {
      queryClient.clear()
      queryClient.setQueryData(ME_KEY, null)
    },
  })
}
