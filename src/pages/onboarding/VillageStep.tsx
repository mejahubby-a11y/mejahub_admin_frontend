import { clsx } from 'clsx'
import { Badge, businessArt, Card, Field, type BusinessType } from '@/components/ui'
import { BUSINESS_TYPES } from './businessTypes'

export const NAME_MAX = 80

export function VillageStep({
  name,
  city,
  type,
  nameError,
  onName,
  onCity,
  onType,
}: {
  name: string
  city: string
  type: BusinessType | null
  nameError?: string
  onName: (value: string) => void
  onCity: (value: string) => void
  onType: (value: BusinessType) => void
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section>
        <Badge>Шаг 2 из 3</Badge>
        <h1 className="mt-3 mb-3 text-4xl font-bold tracking-tight text-forest-deep">
          Какая у вас деревня?
        </h1>
        <p className="mb-6 text-gray-600">
          Деревня — это один ваш бизнес. От типа бизнеса зависит, какие дома появятся сразу.
          Поменять набор домов можно потом.
        </p>
        <Card className="space-y-5 p-6">
          <Field
            label="Название деревни"
            aside={<span className="text-xs text-gray-500">Обязательно</span>}
            hint="Название вашей точки, кофейни или мастерской"
            error={nameError}
            value={name}
            maxLength={NAME_MAX}
            onChange={(event) => onName(event.target.value)}
            placeholder="Кофе Лил"
          />
          <Field
            label="Город"
            aside={<span className="text-xs text-gray-500">необязательно</span>}
            value={city}
            maxLength={80}
            onChange={(event) => onCity(event.target.value)}
            placeholder="Витебск"
          />
        </Card>
        <div className="mt-6 rounded-2xl bg-cream-dark p-5 text-sm text-gray-700">
          <p className="mb-1 font-semibold text-forest-deep">Четыре дома есть всегда</p>
          Во всех деревнях сразу есть <b>Каталог</b>, <b>Заказы</b>, <b>Касса</b> и <b>Люди</b>. Тип
          бизнеса добавит дома под ваши задачи.
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="business-type" className="text-xl font-bold text-forest-deep">
            Тип бизнеса
          </h2>
          <span className="text-xs text-gray-500">{BUSINESS_TYPES.length} вариантов</span>
        </div>
        <div
          role="radiogroup"
          aria-labelledby="business-type"
          className="grid gap-4 sm:grid-cols-2"
        >
          {BUSINESS_TYPES.map((option) => {
            const selected = option.key === type
            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onType(option.key)}
                className={clsx(
                  'group overflow-hidden rounded-2xl border-2 bg-white text-left shadow-sm transition',
                  selected
                    ? 'border-forest bg-meadow/40'
                    : 'border-transparent hover:border-hairline',
                  option.key === 'other' && 'sm:col-span-2'
                )}
              >
                <img src={businessArt[option.key]} alt="" className="h-36 w-full object-cover" />
                <span className="block p-4">
                  <span className="flex items-center justify-between">
                    <span className="font-heading text-lg font-bold text-forest-deep">
                      {option.title}
                    </span>
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-forest text-xs text-white"
                      >
                        ✓
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm text-gray-600">{option.description}</span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {option.extras.map((extra) => (
                      <Badge key={extra} tone={selected ? 'meadow' : 'neutral'}>
                        + {extra}
                      </Badge>
                    ))}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
