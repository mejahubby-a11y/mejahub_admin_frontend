import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { AdminVillage, AdminVillageDetail } from '@/api/admin'
import { SESSION_EXPIRED_EVENT } from '@/lib/api'
import { mockApi, renderRoute, USER, type Handler } from '@/test/utils'
import { formatDate, houseTitle } from './labels'

const ADMIN = { ...USER, role: 'admin' as const }
const HOME = { name: 'Бизнесы на Меже' }
const LIST = 'GET /api/v1/admin/villages'

const COFFEE: AdminVillage = {
  id: 'v-1',
  name: 'Кофе Лил',
  city: 'Витебск',
  business_type: 'food',
  owner: { id: 'u-1', email: 'olga@example.com', name: 'Ольга Минская' },
  member_count: 2,
  banned_at: null,
  ban_reason: '',
  subscription: { plan: 'trial', status: 'trialing', current_period_end: '2026-12-16T10:00:00Z' },
  created_at: '2026-11-30T10:00:00Z',
}

const SHOP: AdminVillage = {
  ...COFFEE,
  id: 'v-2',
  name: 'Лавка у Межи',
  city: '',
  business_type: 'shop',
  owner: { id: 'u-2', email: 'igor@example.com', name: '' },
  member_count: 1,
  banned_at: '2026-12-01T09:00:00Z',
  ban_reason: 'Жалобы гостей',
  subscription: null,
}

const DETAIL: AdminVillageDetail = {
  ...COFFEE,
  members: [
    { user_id: 'u-1', email: 'olga@example.com', name: 'Ольга Минская', role: 'owner' },
    { user_id: 'u-3', email: 'staff@example.com', name: '', role: 'staff' },
  ],
  houses: ['cash', 'orders', 'shipments-v2'],
}

const last = <T,>(items: T[]): T => items[items.length - 1]

function adminApi(handlers: Record<string, Handler> = {}) {
  const params: Record<string, unknown>[] = []
  const api = mockApi({
    'GET /api/v1/auth/me': [200, ADMIN],
    [LIST]: (config) => {
      params.push(config.params)
      return [200, { villages: [COFFEE, SHOP], total: 2 }]
    },
    'GET /api/v1/admin/villages/v-1': [200, DETAIL],
    ...handlers,
  })
  return { ...api, params }
}

async function openCoffee() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Кофе Лил' }))
  const drawer = await screen.findByRole('dialog', { name: 'Кофе Лил' })
  await within(drawer).findByRole('heading', { name: /Люди/ })
  return { user, drawer }
}

describe('admin guards', () => {
  it('redirects a guest to login', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401] })
    const { router } = renderRoute('/')
    expect(await screen.findByRole('heading', { name: 'С возвращением' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.state).toEqual({ from: '/' })
  })

  it('shows a loader, then the businesses', async () => {
    adminApi()
    renderRoute('/')
    expect(screen.getByRole('status')).toHaveTextContent('Загрузка')
    expect(await screen.findByRole('heading', HOME)).toBeInTheDocument()
  })

  it('shows a server error instead of bouncing to login', async () => {
    mockApi({ 'GET /api/v1/auth/me': [500] })
    renderRoute('/')
    expect(await screen.findByText(/Не удалось связаться с сервером/)).toBeInTheDocument()
  })

  it('keeps business owners out', async () => {
    const { calls } = mockApi({ 'GET /api/v1/auth/me': [200, USER] })
    renderRoute('/')
    expect(await screen.findByRole('heading', { name: 'Нет доступа' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'Староста' })).toHaveTextContent(
      /только администраторов платформы/
    )
    expect(calls).not.toContain(LIST)
  })

  it('shows the admin and logs out', async () => {
    const { calls } = adminApi({ 'POST /api/v1/auth/logout': [204] })
    const { router } = renderRoute('/')
    expect(await screen.findByText('Денис Гришанков')).toBeInTheDocument()
    expect(screen.getByText('owner@example.com')).toBeInTheDocument()
    expect(screen.getByText('ДГ')).toBeInTheDocument()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Выйти' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(calls).toContain('POST /api/v1/auth/logout')
  })

  it('uses the email when the admin has no name', async () => {
    adminApi({ 'GET /api/v1/auth/me': [200, { ...ADMIN, name: '' }] })
    renderRoute('/')
    expect(await screen.findByText('OW')).toBeInTheDocument()
    expect(screen.getAllByText('owner@example.com')).toHaveLength(1)
  })

  it('sends a signed-in admin away from /login', async () => {
    adminApi()
    const { router } = renderRoute('/login')
    expect(await screen.findByRole('heading', HOME)).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('goes back to login when the API reports an expired session', async () => {
    adminApi()
    const { router } = renderRoute('/')
    await screen.findByRole('heading', HOME)
    act(() => {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    })
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('renders 404 for unknown pages', () => {
    renderRoute('/nope')
    expect(screen.getByRole('heading', { name: 'Такой страницы нет' })).toBeInTheDocument()
  })
})

describe('businesses list', () => {
  it('shows owners, people, subscriptions and bans', async () => {
    adminApi()
    renderRoute('/')

    const coffee = (await screen.findByRole('button', { name: 'Кофе Лил' })).closest('tr')!
    expect(within(coffee).getByText('Общепит · Витебск')).toBeInTheDocument()
    expect(within(coffee).getByText('Ольга Минская')).toBeInTheDocument()
    expect(within(coffee).getByText('2')).toBeInTheDocument()
    expect(within(coffee).getByText('Пробный период')).toBeInTheDocument()
    expect(within(coffee).getByText('Работает')).toBeInTheDocument()

    const shop = screen.getByRole('button', { name: 'Лавка у Межи' }).closest('tr')!
    expect(within(shop).getByText('Магазин')).toBeInTheDocument()
    expect(within(shop).getByText('—')).toBeInTheDocument()
    expect(within(shop).getByText('Нет подписки')).toBeInTheDocument()
    expect(within(shop).getByText('Заблокирован')).toBeInTheDocument()
    expect(screen.getByText('1–2 из 2')).toBeInTheDocument()
  })

  it('searches and filters on the server', async () => {
    const { params } = adminApi()
    renderRoute('/')
    const user = userEvent.setup()
    await screen.findByRole('button', { name: 'Кофе Лил' })
    expect(last(params)).toEqual({ status: 'all', limit: 50, offset: 0 })

    await user.type(screen.getByRole('searchbox'), '  кофе ')
    await user.click(screen.getByRole('button', { name: 'Найти' }))
    await waitFor(() => expect(last(params)).toMatchObject({ q: 'кофе' }))

    const state = screen.getByRole('group', { name: 'Состояние бизнеса' })
    await user.click(within(state).getByRole('button', { name: 'Заблокированы' }))
    await waitFor(() => expect(last(params)).toMatchObject({ status: 'banned', q: 'кофе' }))
    expect(within(state).getByRole('button', { name: 'Заблокированы' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('subscriptions view: plan, period end and status filter', async () => {
    const { params } = adminApi()
    renderRoute('/')
    const user = userEvent.setup()
    await screen.findByRole('button', { name: 'Кофе Лил' })

    await user.click(screen.getByRole('tab', { name: 'Подписки' }))
    const coffee = screen.getByRole('button', { name: 'Кофе Лил' }).closest('tr')!
    expect(within(coffee).getByText('Пробный')).toBeInTheDocument()
    expect(
      within(coffee).getByText(formatDate(COFFEE.subscription!.current_period_end))
    ).toBeInTheDocument()
    const shop = screen.getByRole('button', { name: 'Лавка у Межи' }).closest('tr')!
    expect(within(shop).getAllByText('—')).toHaveLength(2)

    const filter = screen.getByRole('group', { name: 'Статус подписки' })
    await user.click(within(filter).getByRole('button', { name: 'Просрочена' }))
    await waitFor(() => expect(last(params)).toMatchObject({ subscription: 'past_due' }))

    await user.click(screen.getByRole('tab', { name: 'Бизнесы' }))
    await waitFor(() => expect(last(params)).toEqual({ status: 'all', limit: 50, offset: 0 }))
  })

  it('pages through long lists', async () => {
    const page = Array.from({ length: 50 }, (_, i) => ({
      ...COFFEE,
      id: `p-${i}`,
      name: `Деревня ${i}`,
    }))
    const { params } = adminApi({
      [LIST]: (config) => {
        params.push(config.params)
        const offset = (config.params as { offset: number }).offset
        return [200, { villages: offset === 0 ? page : [SHOP], total: 51 }]
      },
    })
    renderRoute('/')
    const user = userEvent.setup()
    expect(await screen.findByText('1–50 из 51')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '◀ Назад' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Дальше ▶' }))
    expect(await screen.findByText('51–51 из 51')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Дальше ▶' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '◀ Назад' }))
    expect(await screen.findByText('1–50 из 51')).toBeInTheDocument()
  })

  it('shows empty, loading and error states', async () => {
    adminApi({ [LIST]: [200, { villages: [], total: 0 }] })
    const { unmount } = renderRoute('/')
    expect(await screen.findByText('Ничего не нашлось.')).toBeInTheDocument()
    expect(screen.getByText('0–0 из 0')).toBeInTheDocument()
    unmount()

    adminApi({ [LIST]: () => new Promise(() => {}) })
    const second = renderRoute('/')
    expect(await screen.findByText('Загружаем бизнесы…')).toBeInTheDocument()
    second.unmount()

    adminApi({ [LIST]: [500] })
    renderRoute('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить бизнесы')
  })
})

describe('business card', () => {
  it('shows owner, people and houses; closes', async () => {
    adminApi()
    renderRoute('/')
    const { user, drawer } = await openCoffee()

    expect(within(drawer).getByText(/Общепит · Витебск · с/)).toBeInTheDocument()
    expect(within(drawer).getByRole('link', { name: 'olga@example.com' })).toHaveAttribute(
      'href',
      'mailto:olga@example.com'
    )
    expect(within(drawer).getByRole('heading', { name: 'Люди · 2' })).toBeInTheDocument()
    expect(within(drawer).getByRole('heading', { name: 'Владелец' })).toBeInTheDocument()
    expect(within(drawer).getAllByText('Владелец')).toHaveLength(2)
    expect(within(drawer).getByText('staff@example.com')).toBeInTheDocument()
    expect(within(drawer).getByText('Сотрудник')).toBeInTheDocument()
    expect(within(drawer).getByText(houseTitle('cash'))).toBeInTheDocument()
    expect(within(drawer).getByText('Заказы')).toBeInTheDocument()
    expect(within(drawer).getByText('shipments-v2')).toBeInTheDocument()

    await user.click(within(drawer).getByRole('button', { name: 'Закрыть' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows loading and error inside the card', async () => {
    adminApi({ 'GET /api/v1/admin/villages/v-1': () => new Promise(() => {}) })
    const { unmount } = renderRoute('/')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Кофе Лил' }))
    expect(
      within(screen.getByRole('dialog', { name: 'Бизнес' })).getByRole('status')
    ).toHaveTextContent('Загружаем…')
    unmount()

    adminApi({ 'GET /api/v1/admin/villages/v-1': [500] })
    renderRoute('/')
    await user.click(await screen.findByRole('button', { name: 'Кофе Лил' }))
    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'Не удалось загрузить бизнес.'
    )
  })

  it('bans with a reason and refreshes the list', async () => {
    let banned = false
    const { calls } = adminApi({
      'GET /api/v1/admin/villages/v-1': () =>
        banned
          ? [200, { ...DETAIL, banned_at: '2026-12-02T12:00:00Z', ban_reason: 'Не платит' }]
          : [200, DETAIL],
      'POST /api/v1/admin/villages/v-1/ban': (config) => {
        expect(JSON.parse(config.data as string)).toEqual({ reason: 'Не платит' })
        banned = true
        return [200, COFFEE]
      },
    })
    renderRoute('/')
    const { user, drawer } = await openCoffee()

    const submit = within(drawer).getByRole('button', { name: 'Заблокировать' })
    expect(submit).toBeDisabled()
    await user.type(within(drawer).getByLabelText('Причина блокировки'), '  Не платит ')
    await user.click(submit)

    expect(await within(drawer).findByText('Причина: Не платит')).toBeInTheDocument()
    expect(within(drawer).getByText(/с 02\.12\.2026/)).toBeInTheDocument()
    expect(calls.filter((call) => call === LIST).length).toBeGreaterThan(1)
  })

  it('shows why a ban failed', async () => {
    adminApi({
      'POST /api/v1/admin/villages/v-1/ban': [422, { detail: 'Причина слишком короткая' }],
    })
    renderRoute('/')
    const { user, drawer } = await openCoffee()
    await user.type(within(drawer).getByLabelText('Причина блокировки'), 'Спам')
    await user.click(within(drawer).getByRole('button', { name: 'Заблокировать' }))
    expect(await within(drawer).findByRole('alert')).toHaveTextContent('Причина слишком короткая')
  })

  it('unbans; shows when that fails', async () => {
    const bannedDetail = { ...DETAIL, banned_at: '2026-12-01T09:00:00Z', ban_reason: 'Жалобы' }
    let attempts = 0
    adminApi({
      'GET /api/v1/admin/villages/v-1': () => [200, attempts > 1 ? DETAIL : bannedDetail],
      'POST /api/v1/admin/villages/v-1/unban': () => (++attempts === 1 ? [500] : [200, COFFEE]),
    })
    renderRoute('/')
    const { user, drawer } = await openCoffee()

    await user.click(within(drawer).getByRole('button', { name: 'Разблокировать' }))
    expect(await within(drawer).findByRole('alert')).toHaveTextContent('Не удалось разблокировать.')

    await user.click(within(drawer).getByRole('button', { name: 'Разблокировать' }))
    expect(await within(drawer).findByRole('button', { name: 'Заблокировать' })).toBeInTheDocument()
  })

  it('changes the subscription', async () => {
    adminApi({
      'PUT /api/v1/admin/villages/v-1/subscription': (config) => {
        expect(JSON.parse(config.data as string)).toEqual({
          plan: 'business',
          status: 'active',
          current_period_end: '2027-01-31T23:59:59Z',
        })
        return [200, COFFEE]
      },
    })
    renderRoute('/')
    const { user, drawer } = await openCoffee()
    expect(within(drawer).getByText(/Сейчас: Пробный, пробный период до/)).toBeInTheDocument()

    await user.selectOptions(within(drawer).getByLabelText('Тариф'), 'business')
    await user.selectOptions(within(drawer).getByLabelText('Статус'), 'active')
    const date = within(drawer).getByLabelText('Оплачено до')
    await user.clear(date)
    await user.type(date, '2027-01-31')
    await user.click(within(drawer).getByRole('button', { name: 'Сохранить подписку' }))

    expect(await within(drawer).findByText('Подписка сохранена.')).toBeInTheDocument()
  })

  it('starts a subscription for a business without one; shows errors', async () => {
    adminApi({
      'GET /api/v1/admin/villages/v-2': [200, { ...DETAIL, ...SHOP }],
      'PUT /api/v1/admin/villages/v-2/subscription': [500],
    })
    renderRoute('/')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Лавка у Межи' }))
    const drawer = await screen.findByRole('dialog', { name: 'Лавка у Межи' })
    expect(await within(drawer).findByText(/Подписки ещё нет/)).toBeInTheDocument()
    expect(within(drawer).getByText('Магазин · с 30.11.2026')).toBeInTheDocument()

    const save = within(drawer).getByRole('button', { name: 'Сохранить подписку' })
    expect(save).toBeDisabled()
    await user.type(within(drawer).getByLabelText('Оплачено до'), '2027-02-01')
    await user.click(save)
    expect(await within(drawer).findByRole('alert')).toHaveTextContent(
      'Не удалось сохранить подписку.'
    )
  })
})
