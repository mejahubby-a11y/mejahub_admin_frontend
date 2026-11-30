import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SESSION_EXPIRED_EVENT } from '@/lib/api'
import { mockApi, renderRoute, USER } from '@/test/utils'

describe('cabinet and guards', () => {
  it('redirects a guest from the cabinet to login', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401] })
    const { router } = renderRoute('/')

    expect(await screen.findByRole('heading', { name: 'С возвращением' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.state).toEqual({ from: '/' })
  })

  it('shows a loader while the session is checked', async () => {
    mockApi({ 'GET /api/v1/auth/me': [200, USER] })
    renderRoute('/')
    expect(screen.getByRole('status')).toHaveTextContent('Загрузка')
    expect(await screen.findByRole('heading', { name: /Ваши деревни/ })).toBeInTheDocument()
  })

  it('shows a server error instead of bouncing to login', async () => {
    mockApi({ 'GET /api/v1/auth/me': [500] })
    renderRoute('/')
    expect(await screen.findByText(/Не удалось связаться с сервером/)).toBeInTheDocument()
  })

  it('shows the user, the empty state and logs out', async () => {
    const { calls } = mockApi({
      'GET /api/v1/auth/me': [200, USER],
      'POST /api/v1/auth/logout': [204],
    })
    const { router } = renderRoute('/')

    expect(await screen.findByText('Денис Гришанков')).toBeInTheDocument()
    expect(screen.getByText('ДГ')).toBeInTheDocument()
    expect(await screen.findByText('Здесь пока пусто')).toBeInTheDocument()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Выйти' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(calls).toContain('POST /api/v1/auth/logout')
  })

  it('uses email initials when the user has no name', async () => {
    mockApi({ 'GET /api/v1/auth/me': [200, { ...USER, name: '' }] })
    renderRoute('/')
    expect(await screen.findByText('OW')).toBeInTheDocument()
    expect(screen.getAllByText('owner@example.com')).toHaveLength(1)
  })

  it('sends a signed-in user away from /login', async () => {
    mockApi({ 'GET /api/v1/auth/me': [200, USER] })
    const { router } = renderRoute('/login')
    expect(await screen.findByRole('heading', { name: /Ваши деревни/ })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('goes back to login when the API reports an expired session', async () => {
    mockApi({ 'GET /api/v1/auth/me': [200, USER] })
    const { router } = renderRoute('/')
    await screen.findByRole('heading', { name: /Ваши деревни/ })

    act(() => {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    })

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('renders 404 for unknown pages', async () => {
    renderRoute('/nope')
    expect(screen.getByRole('heading', { name: 'Такой страницы нет' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'В кабинет' })).toHaveAttribute('href', '/')
  })
})
