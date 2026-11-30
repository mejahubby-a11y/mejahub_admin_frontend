import { AxiosError } from 'axios'
import { describe, expect, it, vi } from 'vitest'
import { api, errorDetail, handleUnauthorized, httpStatus, SESSION_EXPIRED_EVENT } from '@/lib/api'
import { mockApi } from '@/test/utils'

function onExpired() {
  const listener = vi.fn()
  window.addEventListener(SESSION_EXPIRED_EVENT, listener)
  return listener
}

describe('api 401 handling', () => {
  it('refreshes once and retries the original request', async () => {
    let meCalls = 0
    const { calls } = mockApi({
      'GET /api/v1/villages': () => (++meCalls === 1 ? [401] : [200, { ok: true }]),
      'POST /api/v1/auth/refresh': [200, {}],
    })

    const { data } = await api.get('/api/v1/villages')

    expect(data).toEqual({ ok: true })
    expect(calls).toEqual([
      'GET /api/v1/villages',
      'POST /api/v1/auth/refresh',
      'GET /api/v1/villages',
    ])
  })

  it('shares one refresh between parallel 401s', async () => {
    const seen = new Set<string>()
    const { calls } = mockApi({
      'GET /a': (config) => (seen.has(`${config.url}`) ? [200, 'a'] : (seen.add('/a'), [401])),
      'GET /b': (config) => (seen.has(`${config.url}`) ? [200, 'b'] : (seen.add('/b'), [401])),
      'POST /api/v1/auth/refresh': [200, {}],
    })

    const [a, b] = await Promise.all([api.get('/a'), api.get('/b')])

    expect([a.data, b.data]).toEqual(['a', 'b'])
    expect(calls.filter((c) => c.includes('refresh'))).toHaveLength(1)
  })

  it('signals an expired session when refresh fails', async () => {
    const listener = onExpired()
    mockApi({ 'GET /x': [401], 'POST /api/v1/auth/refresh': [401] })

    await expect(api.get('/x')).rejects.toBeInstanceOf(AxiosError)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('signals an expired session when the retry is still 401', async () => {
    const listener = onExpired()
    mockApi({ 'GET /x': [401], 'POST /api/v1/auth/refresh': [200, {}] })

    await expect(api.get('/x')).rejects.toBeInstanceOf(AxiosError)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('does not refresh for auth endpoints or non-401 errors', async () => {
    const listener = onExpired()
    const { calls } = mockApi({ 'POST /api/v1/auth/login': [401], 'GET /y': [500] })

    await expect(api.post('/api/v1/auth/login', {})).rejects.toBeInstanceOf(AxiosError)
    await expect(api.get('/y')).rejects.toBeInstanceOf(AxiosError)

    expect(calls).toEqual(['POST /api/v1/auth/login', 'GET /y'])
    expect(listener).not.toHaveBeenCalled()
  })

  it('rethrows 401 errors that carry no request config', async () => {
    const error = new AxiosError('x', '401', undefined, null, {
      status: 401,
    } as never)
    await expect(handleUnauthorized(error)).rejects.toBe(error)
  })
})

describe('errorDetail', () => {
  it('uses the server detail string, otherwise the fallback', () => {
    const withDetail = new AxiosError('x', '409', undefined, null, {
      data: { detail: 'Email already registered' },
    } as never)
    const withList = new AxiosError('x', '422', undefined, null, {
      data: { detail: [{ msg: 'bad' }] },
    } as never)

    expect(errorDetail(withDetail, 'fallback')).toBe('Email already registered')
    expect(errorDetail(withList, 'fallback')).toBe('fallback')
    expect(errorDetail(new Error('boom'), 'fallback')).toBe('fallback')
  })
})

describe('httpStatus', () => {
  it('reads the response status of axios errors only', () => {
    const notFound = new AxiosError('x', '404', undefined, null, { status: 404 } as never)
    expect(httpStatus(notFound)).toBe(404)
    expect(httpStatus(new AxiosError('Network Error'))).toBeUndefined()
    expect(httpStatus(new Error('boom'))).toBeUndefined()
  })
})
