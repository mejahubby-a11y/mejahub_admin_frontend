import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi, renderRoute, USER, type Handler, type Reply } from '@/test/utils'

const VILLAGE = {
  id: 'v-1',
  name: 'Кофе Лил',
  city: 'Витебск',
  business_type: 'food',
  role: 'owner',
  member_count: 3,
  created_at: '2026-11-30T10:00:00Z',
}

const house = (key: string, title: string, always = false) => ({
  key,
  title,
  description: `Описание: ${title}`,
  always,
})

const HOUSES = [
  house('catalog', 'Каталог', true),
  house('orders', 'Заказы', true),
  house('cash', 'Касса', true),
  house('people', 'Люди', true),
  house('pantry', 'Продукты и сроки'),
]

const CATALOG = [
  ...HOUSES.slice(0, 4).map((item) => ({ ...item, recommended: true, types: [] })),
  { ...HOUSES[4], recommended: true, types: ['food'] },
  { ...house('recipes', 'Рецепты'), recommended: true, types: ['food'] },
  { ...house('stock', 'Склад'), recommended: false, types: [] },
]

function villageApi(overrides: Record<string, Handler> = {}) {
  return mockApi({
    'GET /api/v1/auth/me': [200, USER],
    'GET /api/v1/villages': [
      200,
      { villages: [VILLAGE, { ...VILLAGE, id: 'v-2', name: 'Лавка у Межи' }] },
    ],
    'GET /api/v1/villages/v-1': [200, VILLAGE],
    'GET /api/v1/villages/v-1/houses': [200, { houses: HOUSES }],
    ...overrides,
  })
}

const sidebar = () => screen.getAllByRole('navigation', { name: 'Разделы деревни' })[0]
const findSidebar = async () =>
  (await screen.findAllByRole('navigation', { name: 'Разделы деревни' }))[0]

describe('village overview', () => {
  it('shows the village, empty day numbers, houses and the sidebar', async () => {
    villageApi()
    renderRoute('/v/v-1')

    expect(await screen.findByRole('heading', { level: 1, name: 'Кофе Лил' })).toBeInTheDocument()
    expect(screen.getByText('Витебск · Общепит · 3 человека в команде')).toBeInTheDocument()
    expect(screen.getByText('Владелец')).toBeInTheDocument()

    const stats = screen.getByRole('region', { name: 'Цифры дня' })
    expect(within(stats).getAllByText('пока нет данных')).toHaveLength(4)
    expect(within(stats).getByText('Появится с домом «Заказы»')).toBeInTheDocument()

    expect(screen.getByText('5 домов')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Описание: Продукты и сроки/ })).toHaveAttribute(
      'href',
      '/v/v-1/pantry'
    )
    expect(screen.getByText(/Здесь появятся заказы, чеки/)).toBeInTheDocument()

    const nav = sidebar()
    expect(within(nav).getByRole('link', { name: 'Обзор' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByRole('link', { name: 'Мои деревни' })).toHaveAttribute('href', '/')
  })

  it('opens a house from the sidebar and shows it is still being built', async () => {
    villageApi()
    const { router } = renderRoute('/v/v-1')
    await userEvent.click(within(await findSidebar()).getByRole('link', { name: 'Касса' }))

    expect(router.state.location.pathname).toBe('/v/v-1/cash')
    expect(screen.getByRole('heading', { level: 1, name: 'Касса' })).toBeInTheDocument()
    expect(screen.getByText('Дом ещё строится')).toBeInTheDocument()
    expect(within(sidebar()).getByRole('link', { name: 'Касса' })).toHaveAttribute(
      'aria-current',
      'page'
    )

    await userEvent.click(screen.getByRole('link', { name: '← К обзору деревни' }))
    expect(router.state.location.pathname).toBe('/v/v-1')
  })

  it('explains a house that is not enabled in this village', async () => {
    villageApi()
    renderRoute('/v/v-1/stock')
    expect(await screen.findByText('Такого дома здесь нет')).toBeInTheDocument()
    expect(screen.getByText(/Включить его можно через/)).toBeInTheDocument()
  })

  it('hides owner tools from staff', async () => {
    villageApi({
      'GET /api/v1/auth/me': [200, { ...USER, name: '' }],
      'GET /api/v1/villages/v-1': [200, { ...VILLAGE, role: 'staff', city: '' }],
    })
    renderRoute('/v/v-1/stock')
    expect(await screen.findByText('Такого дома здесь нет')).toBeInTheDocument()
    expect(screen.queryByText(/Включить его можно через/)).toBeNull()
    expect(screen.queryByRole('button', { name: '+ Построить дом' })).toBeNull()
    expect(screen.getByText(USER.email)).toBeInTheDocument()

    await userEvent.click(within(sidebar()).getByRole('link', { name: 'Обзор' }))
    expect(await screen.findByText('Сотрудник')).toBeInTheDocument()
    expect(screen.getByText('Общепит · 3 человека в команде')).toBeInTheDocument()
    expect(screen.queryByText('Свободный участок')).toBeNull()
  })
})

describe('village loading and errors', () => {
  it('shows a loader until the village arrives', async () => {
    villageApi({ 'GET /api/v1/villages/v-1': () => new Promise<Reply>(() => {}) })
    renderRoute('/v/v-1')
    expect(await screen.findByText('Загружаем деревню')).toBeInTheDocument()
  })

  it('says a foreign or unknown village is not found', async () => {
    villageApi({ 'GET /api/v1/villages/v-1': [404, { detail: 'Village not found' }] })
    renderRoute('/v/v-1')
    expect(await screen.findByText('Деревня не найдена')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Мои деревни' })).toHaveAttribute('href', '/')
  })

  it('reports a server failure separately', async () => {
    villageApi({ 'GET /api/v1/villages/v-1/houses': 'network-error' })
    renderRoute('/v/v-1')
    expect(await screen.findByText('Не удалось загрузить деревню')).toBeInTheDocument()
  })
})

describe('village sidebar', () => {
  it('switches to another village', async () => {
    villageApi({
      'GET /api/v1/villages/v-2': [200, { ...VILLAGE, id: 'v-2', name: 'Лавка у Межи' }],
      'GET /api/v1/villages/v-2/houses': [200, { houses: HOUSES.slice(0, 4) }],
    })
    const { router } = renderRoute('/v/v-1')
    const switcher = await screen.findByRole('button', { name: /Кофе Лил/ })
    await userEvent.click(switcher)
    expect(switcher).toHaveAttribute('aria-expanded', 'true')

    const others = screen.getByRole('list', { name: 'Другие деревни' })
    expect(within(others).getByRole('link', { name: '+ Создать деревню' })).toHaveAttribute(
      'href',
      '/onboarding'
    )
    await userEvent.click(within(others).getByRole('link', { name: 'Лавка у Межи' }))

    expect(router.state.location.pathname).toBe('/v/v-2')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Лавка у Межи' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Другие деревни' })).toBeNull()
  })

  it('closes the switcher on a second click', async () => {
    villageApi()
    renderRoute('/v/v-1')
    const switcher = await screen.findByRole('button', { name: /Кофе Лил/ })
    await userEvent.click(switcher)
    await userEvent.click(switcher)
    expect(screen.queryByRole('list', { name: 'Другие деревни' })).toBeNull()
  })

  it('opens the mobile menu and closes it on navigation, ✕ and backdrop', async () => {
    villageApi()
    const { router } = renderRoute('/v/v-1')
    await userEvent.click(await screen.findByRole('button', { name: '☰ Меню' }))
    let menu = screen.getByRole('dialog', { name: 'Меню деревни' })
    await userEvent.click(within(menu).getByRole('link', { name: 'Люди' }))
    expect(router.state.location.pathname).toBe('/v/v-1/people')
    expect(screen.queryByRole('dialog', { name: 'Меню деревни' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: '☰ Меню' }))
    await userEvent.click(screen.getByRole('button', { name: '✕ Закрыть' }))
    expect(screen.queryByRole('dialog', { name: 'Меню деревни' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: '☰ Меню' }))
    await userEvent.click(screen.getByTestId('menu-backdrop'))
    expect(screen.queryByRole('dialog', { name: 'Меню деревни' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: '☰ Меню' }))
    menu = screen.getByRole('dialog', { name: 'Меню деревни' })
    await userEvent.click(within(menu).getByRole('button', { name: '+ Построить дом' }))
    expect(screen.queryByRole('dialog', { name: 'Меню деревни' })).toBeNull()
    expect(screen.getByRole('dialog', { name: 'Дома деревни' })).toBeInTheDocument()
  })

  it('goes back to all villages and logs out', async () => {
    villageApi({ 'POST /api/v1/auth/logout': [204] })
    const { router } = renderRoute('/v/v-1')
    await userEvent.click(await screen.findByRole('link', { name: '← Все деревни' }))
    expect(router.state.location.pathname).toBe('/')

    await router.navigate('/v/v-1')
    await screen.findByRole('heading', { level: 1, name: 'Кофе Лил' })
    await userEvent.click(screen.getByRole('button', { name: 'Выйти' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('still leaves for the login page when logout fails', async () => {
    villageApi({ 'POST /api/v1/auth/logout': 'network-error' })
    const { router } = renderRoute('/v/v-1')
    await userEvent.click(await screen.findByRole('button', { name: 'Выйти' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })
})

describe('houses drawer', () => {
  it('turns a house on and saves the new set', async () => {
    let saved: unknown
    villageApi({
      'GET /api/v1/houses/catalog': [200, { houses: CATALOG }],
      'PUT /api/v1/villages/v-1/houses': (config) => {
        saved = JSON.parse(config.data as string)
        return [200, { houses: [...HOUSES, house('recipes', 'Рецепты')] }]
      },
    })
    renderRoute('/v/v-1')
    await userEvent.click(await screen.findByRole('button', { name: /Свободный участок/ }))

    const drawer = screen.getByRole('dialog', { name: 'Дома деревни' })
    expect(await within(drawer).findByRole('switch', { name: 'Каталог' })).toBeDisabled()
    expect(within(drawer).getByRole('button', { name: 'Сохранить' })).toBeDisabled()
    expect(within(drawer).getByRole('switch', { name: 'Продукты и сроки' })).toBeChecked()

    await userEvent.click(within(drawer).getByRole('switch', { name: 'Рецепты' }))
    await userEvent.click(within(drawer).getByRole('switch', { name: 'Продукты и сроки' }))
    await userEvent.click(within(drawer).getByRole('switch', { name: 'Продукты и сроки' }))
    await userEvent.click(within(drawer).getByRole('button', { name: 'Сохранить' }))

    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Дома деревни' })).toBeNull())
    expect(saved).toEqual({ houses: ['catalog', 'orders', 'cash', 'people', 'recipes', 'pantry'] })
    expect(within(sidebar()).getByRole('link', { name: 'Рецепты' })).toBeInTheDocument()
  })

  it('shows the save error and forgets the draft on cancel', async () => {
    villageApi({
      'GET /api/v1/houses/catalog': [200, { houses: CATALOG }],
      'PUT /api/v1/villages/v-1/houses': [403, { detail: 'Only the owner can change the village' }],
    })
    renderRoute('/v/v-1')
    await userEvent.click(await screen.findByRole('button', { name: '+ Построить дом' }))
    const drawer = screen.getByRole('dialog', { name: 'Дома деревни' })
    await userEvent.click(await within(drawer).findByRole('switch', { name: 'Склад' }))
    await userEvent.click(within(drawer).getByRole('button', { name: 'Сохранить' }))
    expect(await within(drawer).findByRole('alert')).toHaveTextContent(
      'Only the owner can change the village'
    )

    await userEvent.click(within(drawer).getByRole('button', { name: 'Отмена' }))
    await userEvent.click(screen.getByRole('button', { name: '+ Построить дом' }))
    const reopened = screen.getByRole('dialog', { name: 'Дома деревни' })
    expect(within(reopened).getByRole('switch', { name: 'Склад' })).not.toBeChecked()
    expect(within(reopened).queryByRole('alert')).toBeNull()
  })

  it('shows catalog loading and failure', async () => {
    let fail: () => void = () => {}
    villageApi({
      'GET /api/v1/houses/catalog': () =>
        new Promise<Reply>((resolve) => {
          fail = () => resolve([500])
        }),
    })
    renderRoute('/v/v-1')
    await userEvent.click(await screen.findByRole('button', { name: /Свободный участок/ }))
    const drawer = screen.getByRole('dialog', { name: 'Дома деревни' })
    expect(within(drawer).getByText('Загружаем дома…')).toBeInTheDocument()
    fail()
    expect(await within(drawer).findByRole('alert')).toHaveTextContent(
      'Не удалось загрузить список домов'
    )
  })
})
