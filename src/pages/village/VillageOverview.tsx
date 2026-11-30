import { Link } from 'react-router-dom'
import { Badge, businessArt, Card, houseArt } from '@/components/ui'
import { plural } from '@/lib/plural'
import { businessTypeOption } from '@/pages/onboarding/businessTypes'
import { useVillageOutlet } from './villageOutlet'

const ROLE_LABEL = { owner: 'Владелец', staff: 'Сотрудник', viewer: 'Просмотр' } as const

/** No orders or cash API yet: the cards say where the number will come from, never invent one. */
const DAY_STATS = [
  { label: 'Заказы сегодня', source: 'Заказы' },
  { label: 'Касса за день', source: 'Касса' },
  { label: 'Чеков', source: 'Касса' },
  { label: 'Средний чек', source: 'Касса' },
]

export function VillageOverview() {
  const { village, houses, openHouses } = useVillageOutlet()
  const type = businessTypeOption(village.business_type)
  const people = `${village.member_count} ${plural(village.member_count, ['человек', 'человека', 'человек'])} в команде`
  const facts = [village.city, type.title, people].filter(Boolean).join(' · ')

  return (
    <>
      <Card className="relative mb-6 overflow-hidden p-6">
        <img
          src={businessArt[village.business_type]}
          alt=""
          className="absolute inset-y-0 right-0 hidden h-full w-80 object-cover opacity-40 [mask-image:linear-gradient(to_left,black,transparent)] sm:block"
        />
        <div className="relative">
          <Badge>{ROLE_LABEL[village.role]}</Badge>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-forest-deep">
            {village.name}
          </h1>
          <p className="mt-1 text-gray-600">{facts}</p>
        </div>
      </Card>

      <section
        aria-label="Цифры дня"
        className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {DAY_STATS.map((stat) => (
          <Card key={stat.label} className="border-t-4 border-t-forest p-4">
            <p className="text-sm text-gray-600">{stat.label}</p>
            <p className="my-2 text-4xl font-bold text-gray-300">
              <span aria-hidden="true">—</span>
              <span className="sr-only">пока нет данных</span>
            </p>
            <p className="text-xs text-gray-500">Появится с домом «{stat.source}»</p>
          </Card>
        ))}
      </section>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-forest-deep">
            Дома деревни
            <Badge tone="neutral">
              {houses.length} {plural(houses.length, ['дом', 'дома', 'домов'])}
            </Badge>
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {houses.map((house) => (
              <li key={house.key}>
                <Link
                  to={`/v/${village.id}/${house.key}`}
                  className="flex h-full flex-col rounded-2xl border border-hairline bg-white p-4 shadow-sm transition hover:border-forest"
                >
                  <img
                    src={houseArt(house.key)}
                    alt=""
                    className="mb-3 h-16 w-16 rounded-xl bg-meadow/50 object-contain"
                  />
                  <span className="font-heading text-lg font-bold text-forest-deep">
                    {house.title}
                  </span>
                  <span className="text-sm text-gray-600">{house.description}</span>
                </Link>
              </li>
            ))}
            {village.role === 'owner' && (
              <li>
                <button
                  type="button"
                  onClick={openHouses}
                  className="flex h-full min-h-40 w-full flex-col items-start justify-end rounded-2xl border-2 border-dashed border-hairline bg-cream-dark p-4 text-left transition hover:border-forest"
                >
                  <span className="text-xs font-semibold text-gray-500">Свободный участок</span>
                  <span className="font-heading text-lg font-bold text-forest-deep">
                    + Построить дом
                  </span>
                  <span className="text-sm text-gray-600">Включите ещё дома для своей деревни</span>
                </button>
              </li>
            )}
          </ul>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold text-forest-deep">Лента деревни</h2>
          <Card className="p-5 text-sm text-gray-600">
            Здесь появятся заказы, чеки, смены и сроки годности, как только в доме начнётся работа.
          </Card>
        </section>
      </div>
    </>
  )
}
