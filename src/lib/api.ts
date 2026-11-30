import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
  withCredentials: true,
})

export const SESSION_EXPIRED_EVENT = 'mejahub:session-expired'

const NO_REFRESH_PATHS = ['/api/v1/auth/login', '/api/v1/auth/refresh', '/api/v1/auth/register']

type RetriableConfig = InternalAxiosRequestConfig & { _retriedAfterRefresh?: boolean }

let refreshPromise: Promise<boolean> | null = null

function refreshSession(): Promise<boolean> {
  refreshPromise ??= api
    .post('/api/v1/auth/refresh')
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

/** On 401: refresh the access cookie once (shared by parallel requests) and retry. */
export async function handleUnauthorized(error: AxiosError): Promise<unknown> {
  const config = error.config as RetriableConfig | undefined
  if (error.response?.status !== 401 || !config) throw error

  const skip = NO_REFRESH_PATHS.some((path) => config.url?.endsWith(path))
  if (skip || config._retriedAfterRefresh) {
    if (!skip) window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    throw error
  }

  if (!(await refreshSession())) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    throw error
  }
  config._retriedAfterRefresh = true
  return api(config)
}

api.interceptors.response.use((response) => response, handleUnauthorized)

/** Server `detail` if it is a plain string, otherwise the fallback text. */
export function errorDetail(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const detail = (error.response?.data as { detail?: unknown } | undefined)?.detail
    if (typeof detail === 'string') return detail
  }
  return fallback
}

/** HTTP status of a failed request, or undefined for network errors and non-axios errors. */
export function httpStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}
