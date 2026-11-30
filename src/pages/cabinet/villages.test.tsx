import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { greeting, plural } from '@/lib/plural'
import { mockApi, renderRoute, USER, type Reply } from '@/test/utils'

function village(id: string, name: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    name,
    city: 'Витебск',
    business_type: 'food',
    role: 'owner',
    member_count: 3,
    created_at: '2026-11-30T10:00:00Z',
    ...extra,
  }
}

const houses = (...keys: [string, string, boolean][]): Reply => [
  200,
  { houses: keys.map(([key, title, always]) => ({ key, title, description: '', always })) },
]

describe('cabinet with villages', () => {
  it('lists villages with type, houses, people and a link inside', async () => {
    mockApi({
      'GET /api/v1/auth/me': [200, USER],
      'GET /api/v1/villages': [
        200,
        {
          villages: [
            village('v-1', 'Кофе Лил'),
            village('v-2', 'Лавка у Межи', {
              business_type: 'shop',
              role: 'staff',
              member_count: 1,
              city: '',
            }),
          ],
        },
      ],
      'GET /api/v1/villages/v-1/houses': houses(
        ['catalog', 'Каталог', true],
        ['pantry', 'Продукты и сроки', false]
      ),
      'GET /api/v1/villages/v-2/houses': houses(['stock', 'Склад', false]),
    })
    renderRoute('/')

    expect(await screen.findByText('2 деревни')).toBeInTheDocument()
    const heading = screen.getByRole('heading', { name: /Ваши деревни/ })
    expect(within(heading).getByText('2')).toBeInTheDocument()

    const coffee = screen.getByRole('heading', { name: 'Кофе Лил' }).closest('div')!
    expect(within(coffee).getByText('Общепит')).toBeInTheDocument()
    expect(within(coffee).getByText('3 человека')).toBeInTheDocument()
    expect(await within(coffee).findByText('Продукты и сроки')).toBeInTheDocument()
    expect(within(coffee).getByRole('link', { name: 'Открыть деревню →' })).toHaveAttribute(
      'href',
      '/v/v-1'
    )

    const shop = screen.getByRole('heading', { name: 'Лавка у Межи' }).closest('div')!
    expect(within(shop).getByText('Сотрудник')).toBeInTheDocument()
    expect(within(shop).getByText('1 человек')).toBeInTheDocument()
    expect(await within(shop).findByText('Склад')).toBeInTheDocument()

    expect(screen.getAllByRole('link', { name: '+ Создать деревню' })).toHaveLength(2)
    expect(screen.queryByText('Здесь пока пусто')).toBeNull()
  })

  it('shows loading and error states for the list', async () => {
    let fail: () => void = () => {}
    mockApi({
      'GET /api/v1/auth/me': [200, USER],
      'GET /api/v1/villages': () =>
        new Promise((resolve) => {
          fail = () => resolve([500])
        }),
    })
    renderRoute('/')
    expect(await screen.findByText('Загружаем деревни…')).toBeInTheDocument()
    fail()
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить деревни')
  })

  it('greets without a name when the user has none', async () => {
    mockApi({ 'GET /api/v1/auth/me': [200, { ...USER, name: '' }] })
    renderRoute('/')
    const title = await screen.findByRole('heading', { level: 1 })
    expect(title.textContent).toBe(greeting(new Date().getHours()))
  })

  it('shows a placeholder while a village houses load', async () => {
    mockApi({
      'GET /api/v1/auth/me': [200, USER],
      'GET /api/v1/villages': [200, { villages: [village('v-1', 'Кофе Лил', { role: 'viewer' })] }],
      'GET /api/v1/villages/v-1/houses': () => new Promise(() => {}),
    })
    renderRoute('/')
    expect(await screen.findByText('Загружаем дома…')).toBeInTheDocument()
    expect(screen.getByText('Просмотр')).toBeInTheDocument()
  })
})

describe('plural and greeting', () => {
  it('picks Russian forms', () => {
    const forms: [string, string, string] = ['деревня', 'деревни', 'деревень']
    expect([1, 2, 5, 11, 21, 22, 112].map((n) => plural(n, forms))).toEqual([
      'деревня',
      'деревни',
      'деревень',
      'деревень',
      'деревня',
      'деревни',
      'деревень',
    ])
  })

  it('greets by the hour', () => {
    expect([3, 8, 14, 21].map(greeting)).toEqual([
      'Доброй ночи',
      'Доброе утро',
      'Добрый день',
      'Добрый вечер',
    ])
  })
})
