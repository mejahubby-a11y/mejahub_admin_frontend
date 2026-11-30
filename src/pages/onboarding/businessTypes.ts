import type { BusinessType } from '@/components/ui'

export interface BusinessTypeOption {
  key: BusinessType
  title: string
  description: string
  /** Extra дома the type adds, as shown on the card. */
  extras: string[]
  /** Heading of the recommended group on the houses step. */
  groupTitle: string | null
}

export const BUSINESS_TYPES: BusinessTypeOption[] = [
  {
    key: 'food',
    title: 'Общепит',
    description: 'Кофейня, пекарня, стритфуд, кулинария или столовая.',
    extras: ['Продукты и сроки', 'Рецепты'],
    groupTitle: 'Для общепита',
  },
  {
    key: 'shop',
    title: 'Магазин',
    description: 'Лавка товаров, одежда, сувениры, фермерские продукты.',
    extras: ['Склад', 'Поставщики'],
    groupTitle: 'Для магазина',
  },
  {
    key: 'services',
    title: 'IT и услуги',
    description: 'Сервис, мастерская, дизайн-студия, коворкинг, частная практика.',
    extras: ['Проекты', 'Часы и запись'],
    groupTitle: 'Для IT и услуг',
  },
  {
    key: 'warehouse',
    title: 'Склад и логистика',
    description: 'Оптовый склад, доставка, аренда инструмента и оборудования.',
    extras: ['Склад', 'Отгрузки'],
    groupTitle: 'Для склада и логистики',
  },
  {
    key: 'other',
    title: 'Другое',
    description: 'Нестандартный формат, сезонное дело или смешанный бизнес.',
    extras: ['Свой набор домов'],
    groupTitle: null,
  },
]

const BY_KEY = Object.fromEntries(BUSINESS_TYPES.map((option) => [option.key, option])) as Record<
  BusinessType,
  BusinessTypeOption
>

export function businessTypeOption(key: BusinessType): BusinessTypeOption {
  return BY_KEY[key]
}

/** «2 доп. дома» with Russian plural forms. */
export function extraHousesLabel(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} доп. дом`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} доп. дома`
  return `${count} доп. домов`
}
