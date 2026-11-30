import { Link, useParams } from 'react-router-dom'
import { art, EmptyState, houseArt } from '@/components/ui'
import { useVillageOutlet } from './villageOutlet'

const backLink =
  'inline-flex items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-hover'

/** A house of the village. Its working screen arrives with that house's own ticket. */
export function HousePage() {
  const { houseKey } = useParams()
  const { village, houses } = useVillageOutlet()
  const house = houses.find((item) => item.key === houseKey)
  const overview = (
    <Link to={`/v/${village.id}`} className={backLink}>
      ← К обзору деревни
    </Link>
  )

  if (!house) {
    return (
      <EmptyState art={art.meadow} title="Такого дома здесь нет" action={overview}>
        В деревне «{village.name}» этот дом не включён.
        {village.role === 'owner' && ' Включить его можно через «+ Построить дом».'}
      </EmptyState>
    )
  }

  return (
    <>
      <header className="mb-6 flex items-center gap-4">
        <img
          src={houseArt(house.key)}
          alt=""
          className="h-20 w-20 rounded-2xl bg-meadow/50 object-contain"
        />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-forest-deep">{house.title}</h1>
          <p className="text-gray-600">{house.description}</p>
        </div>
      </header>
      <EmptyState title="Дом ещё строится" action={overview}>
        Работать здесь можно будет в одном из ближайших обновлений.
      </EmptyState>
    </>
  )
}
