import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { CatalogHouse } from '@/api/villages'
import { mockApi, renderRoute, USER, type Handler } from '@/test/utils'
import { extraHousesLabel } from './businessTypes'

const ALWAYS = ['catalog', 'orders', 'cash', 'people']

function house(key: string, title: string, always = false, types: string[] = []) {
  return { key, title, description: `${title} — описание`, always, types } as Omit<
    CatalogHouse,
    'recommended'
  >
}

const HOUSES = [
  house('catalog', 'Каталог', true),
  house('orders', 'Заказы', true),
  house('cash', 'Касса', true),
  house('people', 'Люди', true),
  house('pantry', 'Продукты и сроки', false, ['food']),
  house('recipes', 'Рецепты', false, ['food']),
  house('stock', 'Склад', false, ['shop', 'warehouse']),
]

const catalogFor: Handler = (config) => {
  const type = (config.params as { type?: string }).type
  return [
    200,
    {
      houses: HOUSES.map((h) => ({
        ...h,
        recommended: h.always || (type !== undefined && h.types.includes(type as never)),
      })),
    },
  ]
}

const VILLAGE = {
  id: 'v-1',
  name: 'Кофе Лил',
  city: 'Витебск',
  business_type: 'food',
  role: 'owner',
  member_count: 1,
  created_at: '2026-11-30T10:00:00Z',
}

function api(extra: Record<string, Handler> = {}) {
  const bodies: Record<string, unknown[]> = {}
  const record =
    (key: string, reply: Handler): Handler =>
    (config) => {
      ;(bodies[key] ??= []).push(config.data ? JSON.parse(config.data as string) : undefined)
      return typeof reply === 'function' ? reply(config) : reply
    }
  const mock = mockApi({
    'GET /api/v1/auth/me': [200, USER],
    'GET /api/v1/houses/catalog': catalogFor,
    'POST /api/v1/villages': record('create', [201, VILLAGE]),
    'PUT /api/v1/villages/v-1/houses': record('houses', [200, { houses: [] }]),
    'POST /api/v1/auth/logout': [204],
    ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, record(k, v)])),
  })
  return { ...mock, bodies }
}

async function fillVillage(user: ReturnType<typeof userEvent.setup>, type = 'Общепит') {
  await user.type(await screen.findByLabelText('Название деревни'), '  Кофе Лил ')
  await user.type(screen.getByLabelText('Город'), 'Витебск')
  await user.click(screen.getByRole('radio', { name: new RegExp(type) }))
}

describe('onboarding', () => {
  it('builds a village with the chosen houses and opens the cabinet', async () => {
    const user = userEvent.setup()
    const { bodies } = api()
    const { router } = renderRoute('/onboarding')

    await fillVillage(user)
    expect(screen.getByRole('radio', { name: /Общепит/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText(/Выбрано: Общепит · 2 доп. дома/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))

    expect(
      await screen.findByRole('heading', { name: 'Дома в деревне «Кофе Лил»' })
    ).toBeInTheDocument()
    expect(screen.getByText('3. Дома')).toHaveAttribute('aria-current', 'step')
    const street = screen.getByRole('list', { name: 'Улица деревни' })
    expect(within(street).getByText('Продукты и сроки')).toBeInTheDocument()
    expect(within(street).queryByText('Склад')).toBeNull()
    expect(screen.getByRole('switch', { name: 'Каталог' })).toBeDisabled()

    await user.click(screen.getByRole('switch', { name: 'Рецепты' }))
    await user.click(screen.getByRole('button', { name: 'Другие дома · 1' }))
    await user.click(screen.getByRole('switch', { name: 'Склад' }))
    expect(within(street).getByText('Склад')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Скрыть другие дома' }))
    expect(screen.queryByRole('switch', { name: 'Склад' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Построить деревню →' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(bodies.create).toEqual([{ name: 'Кофе Лил', city: 'Витебск', business_type: 'food' }])
    expect(bodies.houses).toEqual([{ houses: [...ALWAYS, 'pantry', 'stock'] }])
  })

  it('requires a name before the houses step', async () => {
    const user = userEvent.setup()
    api()
    renderRoute('/onboarding')

    const next = await screen.findByRole('button', { name: 'Дальше: дома →' })
    expect(next).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: /Магазин/ }))
    await user.click(next)

    expect(screen.getByLabelText('Название деревни')).toHaveAccessibleDescription(
      'Нужно название деревни'
    )
    expect(screen.getByRole('heading', { name: 'Какая у вас деревня?' })).toBeInTheDocument()
  })

  it('keeps the form and house choices when going back', async () => {
    const user = userEvent.setup()
    api()
    renderRoute('/onboarding')
    await fillVillage(user)
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))
    await user.click(await screen.findByRole('switch', { name: 'Рецепты' }))

    await user.click(screen.getByRole('button', { name: '← Назад' }))
    expect(screen.getByLabelText('Название деревни')).toHaveValue('  Кофе Лил ')
    expect(screen.getByRole('radio', { name: /Общепит/ })).toHaveAttribute('aria-checked', 'true')

    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))
    expect(await screen.findByRole('switch', { name: 'Рецепты' })).toHaveAttribute(
      'aria-checked',
      'false'
    )
  })

  it('does not create a second village when only saving houses failed', async () => {
    const user = userEvent.setup()
    let attempts = 0
    const { bodies } = api({
      'PUT /api/v1/villages/v-1/houses': () => (++attempts === 1 ? 'network-error' : [200, {}]),
    })
    const { router } = renderRoute('/onboarding')
    await fillVillage(user)
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))
    const build = await screen.findByRole('button', { name: 'Построить деревню →' })

    await user.click(build)
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось построить деревню')
    await user.click(build)

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(bodies.create).toHaveLength(1)
    expect(bodies['PUT /api/v1/villages/v-1/houses']).toHaveLength(2)
  })

  it('shows the server reason when creation is refused', async () => {
    const user = userEvent.setup()
    api({ 'POST /api/v1/villages': [422, { detail: 'Name is taken' }] })
    renderRoute('/onboarding')
    await fillVillage(user)
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))
    await user.click(await screen.findByRole('button', { name: 'Построить деревню →' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Name is taken')
  })

  it('handles the "other" type without a recommended group', async () => {
    const user = userEvent.setup()
    api()
    renderRoute('/onboarding')
    await fillVillage(user, 'Другое')
    expect(screen.getByText('Выбрано: Другое')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))

    await screen.findByRole('heading', { name: 'Дома в деревне «Кофе Лил»' })
    expect(screen.queryByText('Рекомендовано')).toBeNull()
    expect(screen.getByRole('button', { name: 'Другие дома · 3' })).toBeInTheDocument()
  })

  it('shows loading and catalog errors', async () => {
    const user = userEvent.setup()
    let release: () => void = () => {}
    api({
      'GET /api/v1/houses/catalog': () =>
        new Promise((resolve) => {
          release = () => resolve([500])
        }),
    })
    renderRoute('/onboarding')
    await fillVillage(user)
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))

    expect(screen.getByRole('status')).toHaveTextContent('Загружаем дома…')
    expect(screen.getByRole('button', { name: 'Построить деревню →' })).toBeDisabled()
    release()
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить список домов')
  })

  it('goes back to the cabinet and logs out from the header', async () => {
    const user = userEvent.setup()
    api()
    const { router } = renderRoute('/onboarding')

    await user.click(await screen.findByRole('button', { name: '← В кабинет' }))
    expect(router.state.location.pathname).toBe('/')

    await user.click(await screen.findByRole('link', { name: 'Построить первую деревню' }))
    await user.click(await screen.findByRole('button', { name: 'Выйти' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('shows "Строим…" while building', async () => {
    const user = userEvent.setup()
    api({ 'POST /api/v1/villages': () => new Promise(() => {}) })
    renderRoute('/onboarding')
    await fillVillage(user)
    await user.click(screen.getByRole('button', { name: 'Дальше: дома →' }))
    await user.click(await screen.findByRole('button', { name: 'Построить деревню →' }))
    expect(await screen.findByRole('button', { name: 'Строим…' })).toBeDisabled()
  })
})

describe('extraHousesLabel', () => {
  it('uses Russian plural forms', () => {
    expect([1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 111].map((n) => extraHousesLabel(n))).toEqual([
      '1 доп. дом',
      '2 доп. дома',
      '4 доп. дома',
      '5 доп. домов',
      '11 доп. домов',
      '12 доп. домов',
      '14 доп. домов',
      '21 доп. дом',
      '22 доп. дома',
      '25 доп. домов',
      '111 доп. домов',
    ])
  })
})
