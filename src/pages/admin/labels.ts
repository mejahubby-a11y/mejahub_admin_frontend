import type { SubscriptionPlan, SubscriptionStatus } from '@/api/admin'
import type { BusinessType, ChipTone } from '@/components/ui'

export const BUSINESS_TYPE: Record<BusinessType, string> = {
  food: 'Общепит',
  shop: 'Магазин',
  services: 'IT и услуги',
  warehouse: 'Склад и логистика',
  other: 'Другое',
}

export const PLAN: Record<SubscriptionPlan, string> = {
  trial: 'Пробный',
  start: 'Старт',
  business: 'Бизнес',
}

export const STATUS: Record<SubscriptionStatus, { label: string; tone: ChipTone }> = {
  trialing: { label: 'Пробный период', tone: 'gold' },
  active: { label: 'Оплачена', tone: 'forest' },
  past_due: { label: 'Просрочена', tone: 'red' },
  cancelled: { label: 'Отменена', tone: 'meadow' },
}

const HOUSE: Record<string, string> = {
  catalog: 'Каталог',
  orders: 'Заказы',
  cash: 'Касса',
  people: 'Люди',
  pantry: 'Продукты и сроки',
  recipes: 'Рецепты',
  stock: 'Склад',
  suppliers: 'Поставщики',
  projects: 'Проекты',
  booking: 'Часы и запись',
  shipments: 'Отгрузки',
}

/** Russian name of a дом; an unknown key (newer API) is shown as is. */
export function houseTitle(key: string): string {
  return HOUSE[key] ?? key
}

export const MEMBER_ROLE = { owner: 'Владелец', staff: 'Сотрудник', viewer: 'Наблюдатель' } as const

/** «31.01.2027» for an ISO timestamp. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ru-RU', { timeZone: 'UTC' })
}

/** `YYYY-MM-DD` for a date input. */
export function toDateInput(iso: string): string {
  return iso.slice(0, 10)
}

/** End of the chosen day in UTC: the subscription is paid through that whole day. */
export function fromDateInput(value: string): string {
  return `${value}T23:59:59Z`
}
