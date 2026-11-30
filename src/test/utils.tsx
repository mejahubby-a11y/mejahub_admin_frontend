import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { vi } from 'vitest'
import { api } from '@/lib/api'
import { SessionWatcher } from '@/components/guards'
import { routes } from '@/router'

export type Reply = [status: number, data?: unknown] | 'network-error'
export type Handler = Reply | ((config: InternalAxiosRequestConfig) => Reply | Promise<Reply>)

/** Replace axios transport: keys are "METHOD /path" (e.g. "GET /api/v1/auth/me"). */
/** Requests most screens make; a test's own handlers override these. */
const DEFAULT_HANDLERS: Record<string, Handler> = {
  'GET /api/v1/villages': [200, { villages: [] }],
}

export function mockApi(ownHandlers: Record<string, Handler>) {
  const handlers = { ...DEFAULT_HANDLERS, ...ownHandlers }
  const calls: string[] = []
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const key = `${config.method?.toUpperCase()} ${config.url}`
    calls.push(key)
    const handler = handlers[key]
    if (handler === undefined) throw new Error(`Unexpected request: ${key}`)
    const reply = typeof handler === 'function' ? await handler(config) : handler
    if (reply === 'network-error') {
      throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)
    }
    const [status, data] = reply
    const response: AxiosResponse = {
      data,
      status,
      statusText: String(status),
      headers: new AxiosHeaders(),
      config,
    }
    if (status >= 400) {
      throw new AxiosError(`Status ${status}`, AxiosError.ERR_BAD_REQUEST, config, null, response)
    }
    return response
  })
  api.defaults.adapter = adapter
  return { adapter, calls }
}

export function testQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

export function renderRoute(path: string, state?: unknown) {
  const queryClient = testQueryClient()
  const router = createMemoryRouter(routes, { initialEntries: [{ pathname: path, state }] })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <SessionWatcher />
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return { ...view, router, queryClient }
}

export const USER = {
  id: '6f1d3c1e-0000-4000-8000-000000000001',
  email: 'owner@example.com',
  name: 'Денис Гришанков',
  role: 'customer' as const,
  created_at: '2026-11-30T10:00:00Z',
}
