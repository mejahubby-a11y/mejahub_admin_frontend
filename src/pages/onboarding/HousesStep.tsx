import { useState } from 'react'
import type { CatalogHouse } from '@/api/villages'
import { Badge, Card, houseArt, Toggle, type BusinessType } from '@/components/ui'
import { businessTypeOption } from './businessTypes'

function HouseRow({
  house,
  on,
  onToggle,
}: {
  house: CatalogHouse
  on: boolean
  onToggle: (key: string, on: boolean) => void
}) {
  return (
    <Card className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-heading font-bold text-forest-deep">
          {house.title}
          {house.always && <Badge tone="neutral">База</Badge>}
        </p>
        <p className="text-sm text-gray-600">{house.description}</p>
      </div>
      {house.always && (
        <span className="text-xs text-gray-400" aria-hidden="true">
          🔒
        </span>
      )}
      <Toggle
        checked={on}
        disabled={house.always}
        label={house.title}
        onChange={(next) => onToggle(house.key, next)}
      />
    </Card>
  )
}

export function HousesStep({
  villageName,
  type,
  catalog,
  enabled,
  onToggle,
}: {
  villageName: string
  type: BusinessType
  catalog: CatalogHouse[]
  enabled: Set<string>
  onToggle: (key: string, on: boolean) => void
}) {
  const [showMore, setShowMore] = useState(false)
  const option = businessTypeOption(type)
  const always = catalog.filter((h) => h.always)
  const recommended = catalog.filter((h) => !h.always && h.recommended)
  const more = catalog.filter((h) => !h.always && !h.recommended)
  const street = catalog.filter((h) => enabled.has(h.key))

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section className="rounded-2xl bg-cream-dark p-6">
        <h2 className="text-lg font-bold text-forest-deep">Улица вашей деревни</h2>
        <p className="mb-5 text-sm text-gray-600">Так будет выглядеть ваша деревня</p>
        <ul aria-label="Улица деревни" className="grid grid-cols-2 gap-4">
          {street.map((house) => (
            <li key={house.key}>
              <Card className="p-3">
                <img
                  src={houseArt(house.key)}
                  alt=""
                  className="h-28 w-full rounded-xl bg-[radial-gradient(ellipse_at_50%_85%,#DCEFD2_0,#F3F8EE_60%,transparent_75%)] object-contain"
                />
                <p className="mt-2 font-heading font-bold text-forest-deep">{house.title}</p>
              </Card>
            </li>
          ))}
          <li className="flex min-h-40 items-center justify-center rounded-2xl border-2 border-dashed border-hairline p-3 text-center text-sm text-gray-500">
            Свободное место для нового дома
          </li>
        </ul>
        <p className="mt-5 text-sm text-gray-600">
          Каждый дом — отдельный раздел кабинета. Деревня растёт вместе с вашим бизнесом.
        </p>
      </section>

      <section>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Шаг 3 из 3</Badge>
          <span className="text-xs text-gray-500">Тип бизнеса: {option.title}</span>
        </div>
        <h1 className="mt-3 mb-3 text-4xl font-bold tracking-tight text-forest-deep">
          Дома в деревне «{villageName}»
        </h1>
        <p className="mb-6 text-gray-600">
          Четыре дома есть в каждой деревне. Остальные можно включить или выключить сейчас и в любой
          момент потом.
        </p>

        <h2 className="mb-3 flex items-center justify-between font-bold text-forest-deep">
          Есть всегда <span className="text-xs font-semibold text-gray-500">Всегда включены</span>
        </h2>
        <div className="mb-6 space-y-3">
          {always.map((house) => (
            <HouseRow key={house.key} house={house} on onToggle={onToggle} />
          ))}
        </div>

        {option.groupTitle && recommended.length > 0 && (
          <>
            <h2 className="mb-3 flex items-center gap-2 font-bold text-forest-deep">
              {option.groupTitle} <Badge>Рекомендовано</Badge>
            </h2>
            <div className="mb-6 space-y-3">
              {recommended.map((house) => (
                <HouseRow
                  key={house.key}
                  house={house}
                  on={enabled.has(house.key)}
                  onToggle={onToggle}
                />
              ))}
            </div>
          </>
        )}

        <button
          type="button"
          aria-expanded={showMore}
          onClick={() => setShowMore((shown) => !shown)}
          className="mb-3 flex w-full items-center justify-between rounded-2xl bg-cream-dark px-5 py-4 text-left font-semibold text-forest-deep"
        >
          {showMore ? 'Скрыть другие дома' : `Другие дома · ${more.length}`}
          <span aria-hidden="true">{showMore ? '▴' : '▾'}</span>
        </button>
        {showMore && (
          <div className="mb-6 space-y-3">
            {more.map((house) => (
              <HouseRow
                key={house.key}
                house={house}
                on={enabled.has(house.key)}
                onToggle={onToggle}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
