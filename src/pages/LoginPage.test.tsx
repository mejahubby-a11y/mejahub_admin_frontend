import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi, renderRoute, USER, type Reply } from '@/test/utils'

async function fillAndSubmit(password = 'correct-horse-1') {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Электронная почта'), 'owner@example.com')
  await user.type(screen.getByLabelText('Пароль'), password)
  await user.click(screen.getByRole('button', { name: 'Войти' }))
  return user
}

describe('LoginPage', () => {
  it('shows the Stitch login layout for a guest', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401] })
    renderRoute('/login')

    expect(await screen.findByRole('heading', { name: 'С возвращением' })).toBeInTheDocument()
    expect(screen.getByText('Деревня, открытая в Меже')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Построить первую' })).toHaveAttribute(
      'href',
      '/register'
    )
    expect(screen.getByRole('link', { name: 'Забыли пароль?' })).toHaveAttribute('href', '/forgot')
    expect(screen.getByText(`© ${new Date().getFullYear()} MejaHub`)).toBeInTheDocument()
  })

  it('signs in; a business owner is told this is the platform admin', async () => {
    const { calls } = mockApi({
      'GET /api/v1/auth/me': [401],
      'POST /api/v1/auth/login': [200, USER],
    })
    const { router } = renderRoute('/login')

    await fillAndSubmit()

    expect(await screen.findByRole('heading', { name: 'Нет доступа' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(calls).toContain('POST /api/v1/auth/login')
  })

  it('returns to the page the guard sent the user away from', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401], 'POST /api/v1/auth/login': [200, USER] })
    const { router } = renderRoute('/login', { from: '/settings' })

    await fillAndSubmit()

    await waitFor(() => expect(router.state.location.pathname).toBe('/settings'))
  })

  it('ignores a "from" that points back to /login', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401], 'POST /api/v1/auth/login': [200, USER] })
    const { router } = renderRoute('/login', { from: '/login' })

    await fillAndSubmit()

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('shows a wrong-credentials message on 401', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401], 'POST /api/v1/auth/login': [401] })
    renderRoute('/login')

    await fillAndSubmit('wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('Неверная почта или пароль')
  })

  it('shows a generic message when the server is unreachable', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401], 'POST /api/v1/auth/login': 'network-error' })
    renderRoute('/login')

    await fillAndSubmit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось войти')
  })

  it('toggles password visibility', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401] })
    renderRoute('/login')
    const user = userEvent.setup()
    const input = await screen.findByLabelText('Пароль')

    await user.click(screen.getByRole('button', { name: 'Показать' }))
    expect(input).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Скрыть' }))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('disables the button while signing in', async () => {
    let finish: (reply: Reply) => void = () => {}
    mockApi({
      'GET /api/v1/auth/me': [401],
      'POST /api/v1/auth/login': () => new Promise<Reply>((resolve) => (finish = resolve)),
    })
    renderRoute('/login')

    await fillAndSubmit()

    const button = await screen.findByRole('button', { name: 'Входим…' })
    expect(button).toBeDisabled()
    finish([200, USER])
    expect(await screen.findByRole('heading', { name: 'Нет доступа' })).toBeInTheDocument()
  })
})
