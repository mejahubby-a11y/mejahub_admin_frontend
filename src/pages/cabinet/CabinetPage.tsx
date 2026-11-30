import { Link, useNavigate } from 'react-router-dom'
import { useLogout } from '@/api/auth'
import { useVillageHouses, useVillages, type Village } from '@/api/villages'
import { Logo } from '@/components/Logo'
import { art, Avatar, Badge, Button, businessArt, Card, EmptyState } from '@/components/ui'
import { useCurrentUser } from '@/lib/currentUser'
import { greeting, plural } from '@/lib/plural'
import { businessTypeOption } from '@/pages/onboarding/businessTypes'

const ROLE_LABEL: Record<Village['role'], string | null> = {
  owner: null,
  staff: 'Сотрудник',
  viewer: 'Просмотр',
}

const linkButton =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-hover'

function VillageHouses({ villageId }: { villageId: string }) {
  const { data: houses } = useVillageHouses(villageId)
  if (!houses) return <p className="h-14 text-xs text-gray-400">Загружаем дома…</p>
  return (
    <ul aria-label="Рабочие дома" className="flex min-h-14 flex-wrap content-start gap-1.5">
      {houses.map((house) => (
        <li key={house.key}>
          <Badge tone={house.always ? 'neutral' : 'meadow'}>{house.title}</Badge>
        </li>
      ))}
    </ul>
  )
}

function VillageCard({ village }: { village: Village }) {
  const type = businessTypeOption(village.business_type)
  const role = ROLE_LABEL[village.role]
  return (
    <Card className="flex flex-col overflow-hidden border-t-4 border-t-forest p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge>{type.title}</Badge>
        {role && <Badge tone="neutral">{role}</Badge>}
      </div>
      <h3 className="text-xl font-bold text-forest-deep">{village.name}</h3>
      <p className="mb-3 h-5 text-sm text-gray-500">{village.city}</p>
      <img
        src={businessArt[village.business_type]}
        alt=""
        className="mb-4 h-36 w-full rounded-xl object-cover"
      />
      <p className="mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Рабочие дома</p>
      <VillageHouses villageId={village.id} />
      <p className="mt-4 mb-4 text-sm text-gray-600">
        {village.member_count} {plural(village.member_count, ['человек', 'человека', 'человек'])}
      </p>
      <Link to={`/v/${village.id}`} className={`${linkButton} mt-auto w-full`}>
        Открыть деревню →
      </Link>
    </Card>
  )
}

export function CabinetPage() {
  const user = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()
  const villages = useVillages()

  const onLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })
  }

  const firstName = user.name.trim().split(/\s+/)[0]
  const hello = greeting(new Date().getHours())
  const count = villages.data?.length ?? 0

  return (
    <div className="min-h-screen bg-cream">
      <header className="flex items-center justify-between border-b border-hairline bg-white px-6 py-3">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="hidden text-right text-sm sm:block">
            <span className="block font-semibold text-forest-deep">{user.name || user.email}</span>
            {user.name && <span className="block text-xs text-gray-500">{user.email}</span>}
          </span>
          <Avatar name={user.name} fallback={user.email} />
          <Button variant="ghost" size="sm" onClick={onLogout} loading={logout.isPending}>
            Выйти
          </Button>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <img
          src={art.hero}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cream/40 to-cream" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-6 pt-10 pb-8">
          <div>
            <p className="mb-1 text-xs font-bold tracking-wider text-forest uppercase">
              Кабинет владельца
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-forest-deep">
              {firstName ? `${hello}, ${firstName}` : hello}
            </h1>
            {villages.data && count > 0 && (
              <p className="mt-1 text-gray-600">
                {count} {plural(count, ['деревня', 'деревни', 'деревень'])}
              </p>
            )}
          </div>
          {count > 0 && (
            <Link to="/onboarding" className={linkButton}>
              + Создать деревню
            </Link>
          )}
        </div>
      </section>

      <main className="mx-auto grid max-w-6xl gap-8 px-6 pb-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-forest-deep">
            Ваши деревни {count > 0 && <Badge>{count}</Badge>}
          </h2>

          {villages.isPending && (
            <p role="status" className="text-gray-500">
              Загружаем деревни…
            </p>
          )}
          {villages.isError && (
            <p role="alert" className="rounded-xl bg-terracotta-soft p-4 text-terracotta">
              Не удалось загрузить деревни. Обновите страницу.
            </p>
          )}
          {villages.data && count === 0 && (
            <EmptyState
              art={art.meadow}
              title="Здесь пока пусто"
              action={
                <Link to="/onboarding" className={`${linkButton} px-5 py-3 text-base`}>
                  Построить первую деревню
                </Link>
              }
            >
              Деревня — это ваш бизнес. Выберите тип, и нужные дома появятся сразу.
            </EmptyState>
          )}
          {villages.data && count > 0 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {villages.data.map((village) => (
                  <VillageCard key={village.id} village={village} />
                ))}
              </div>
              <div className="mt-6 flex flex-col gap-5 rounded-2xl bg-cream-dark p-5 sm:flex-row sm:items-center">
                <img
                  src={art.meadow}
                  alt=""
                  className="h-32 w-full rounded-xl object-cover sm:w-56"
                />
                <div>
                  <h3 className="mb-1 text-lg font-bold text-forest-deep">Построить деревню</h3>
                  <p className="mb-3 text-sm text-gray-600">
                    Откройте ещё один бизнес: кофейню, лавку, мастерскую или склад.
                  </p>
                  <Link
                    to="/onboarding"
                    className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-forest hover:bg-meadow"
                  >
                    + Создать деревню
                  </Link>
                </div>
              </div>
            </>
          )}
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl bg-cream-dark p-5 text-sm text-gray-700">
            <h2 className="mb-2 font-bold text-forest-deep">Как устроен MejaHub</h2>
            Каждая деревня — отдельный бизнес со своими людьми, кассой и заказами. Люди одной
            деревни не видят другие.
          </div>
        </aside>
      </main>
    </div>
  )
}
