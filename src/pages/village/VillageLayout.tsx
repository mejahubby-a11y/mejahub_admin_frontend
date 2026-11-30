import { useState } from 'react'
import { Link, Outlet, useParams } from 'react-router-dom'
import { useVillage, useVillageHouses } from '@/api/villages'
import { AuthFooter } from '@/components/AuthFooter'
import { art, Avatar, EmptyState } from '@/components/ui'
import { httpStatus } from '@/lib/api'
import { useCurrentUser } from '@/lib/currentUser'
import { HousesDrawer } from './HousesDrawer'
import { VillageNav } from './VillageNav'
import type { VillageOutlet } from './villageOutlet'

const cabinetLink =
  'inline-flex items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-hover'

function VillageProblem({ error }: { error: unknown }) {
  // A foreign village answers 404 (never 403), a malformed id 422: both mean «not yours».
  const missing = [404, 422].includes(httpStatus(error) ?? 0)
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-6">
      <div className="w-full max-w-lg">
        <EmptyState
          art={art.meadow}
          title={missing ? 'Деревня не найдена' : 'Не удалось загрузить деревню'}
          action={
            <Link to="/" className={cabinetLink}>
              ← Мои деревни
            </Link>
          }
        >
          {missing
            ? 'Её нет или у вас нет к ней доступа.'
            : 'Проверьте соединение и обновите страницу.'}
        </EmptyState>
      </div>
    </div>
  )
}

/** Frame for everything inside one village: sidebar of houses, top bar, page outlet. */
export function VillageLayout() {
  const { villageId = '' } = useParams()
  const user = useCurrentUser()
  const village = useVillage(villageId)
  const houses = useVillageHouses(villageId)
  const [menuOpen, setMenuOpen] = useState(false)
  const [housesOpen, setHousesOpen] = useState(false)

  const error = village.error ?? houses.error
  if (error) return <VillageProblem error={error} />
  if (!village.data || !houses.data) {
    return (
      <div role="status" className="flex min-h-screen items-center justify-center bg-cream">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-meadow border-t-forest" />
        <span className="sr-only">Загружаем деревню</span>
      </div>
    )
  }

  const openHouses = () => {
    setMenuOpen(false)
    setHousesOpen(true)
  }
  const nav = (
    <VillageNav
      village={village.data}
      houses={houses.data}
      onNavigate={() => setMenuOpen(false)}
      onBuild={openHouses}
    />
  )
  const outlet: VillageOutlet = { village: village.data, houses: houses.data, openHouses }

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto bg-forest-deep p-3 lg:block">
        {nav}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-hairline bg-white px-6 py-3">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-lg border border-hairline px-3 py-1.5 text-sm font-semibold text-forest-deep lg:hidden"
          >
            ☰ Меню
          </button>
          <nav aria-label="Путь" className="flex min-w-0 flex-1 items-center gap-2 text-sm">
            <Link to="/" className="hidden text-gray-500 hover:text-forest sm:inline">
              Мои деревни
            </Link>
            <span aria-hidden="true" className="hidden text-gray-300 sm:inline">
              /
            </span>
            <span className="truncate font-heading text-lg font-bold text-forest-deep">
              {village.data.name}
            </span>
          </nav>
          <Avatar name={user.name} fallback={user.email} />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-6">
          <Outlet context={outlet} />
        </main>
        <div className="px-6 pb-4">
          <div className="mx-auto max-w-6xl">
            <AuthFooter />
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            data-testid="menu-backdrop"
            className="absolute inset-0 bg-forest-dark/30"
            onClick={() => setMenuOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Меню деревни"
            className="relative flex h-full w-72 max-w-[85vw] flex-col bg-forest-deep p-3"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="mb-3 self-end rounded-lg px-2 py-1 text-sm text-white/80 hover:bg-white/10"
            >
              ✕ Закрыть
            </button>
            <div className="min-h-0 flex-1">{nav}</div>
          </div>
        </div>
      )}

      {village.data.role === 'owner' && (
        <HousesDrawer
          open={housesOpen}
          onClose={() => setHousesOpen(false)}
          village={village.data}
          houses={houses.data}
        />
      )}
    </div>
  )
}
