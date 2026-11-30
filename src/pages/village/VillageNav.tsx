import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import { useLogout } from '@/api/auth'
import { useVillages, type House, type Village } from '@/api/villages'
import { Avatar, houseArt } from '@/components/ui'
import { useCurrentUser } from '@/lib/currentUser'
import { businessTypeOption } from '@/pages/onboarding/businessTypes'

const itemClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition',
    isActive ? 'bg-meadow text-forest-deep' : 'text-white/85 hover:bg-white/10 hover:text-white'
  )

/** Dark forest sidebar: village switcher, overview, enabled houses, the user at the bottom. */
export function VillageNav({
  village,
  houses,
  onNavigate,
  onBuild,
}: {
  village: Village
  houses: House[]
  /** Called after any link is followed (closes the mobile menu). */
  onNavigate: () => void
  onBuild: () => void
}) {
  const user = useCurrentUser()
  const villages = useVillages()
  const logout = useLogout()
  const navigate = useNavigate()
  const [switching, setSwitching] = useState(false)
  const others = (villages.data ?? []).filter((other) => other.id !== village.id)

  const follow = () => {
    setSwitching(false)
    onNavigate()
  }
  const onLogout = () =>
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="rounded-xl bg-white/10">
        <button
          type="button"
          aria-expanded={switching}
          onClick={() => setSwitching((open) => !open)}
          className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
        >
          <span className="min-w-0">
            <span className="block truncate font-heading text-lg font-bold text-white">
              {village.name}
            </span>
            <span className="block text-[11px] font-bold tracking-wider text-white/70 uppercase">
              {businessTypeOption(village.business_type).title}
            </span>
          </span>
          <span aria-hidden="true" className="text-white/70">
            {switching ? '▴' : '▾'}
          </span>
        </button>
        {switching && (
          <ul aria-label="Другие деревни" className="border-t border-white/10 p-1.5">
            {others.map((other) => (
              <li key={other.id}>
                <Link
                  to={`/v/${other.id}`}
                  onClick={follow}
                  className="block truncate rounded-lg px-3 py-2 text-sm text-white/85 hover:bg-white/10"
                >
                  {other.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/onboarding"
                onClick={follow}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-meadow hover:bg-white/10"
              >
                + Создать деревню
              </Link>
            </li>
          </ul>
        )}
      </div>

      <nav aria-label="Разделы деревни" className="flex flex-col gap-1">
        <NavLink end to={`/v/${village.id}`} onClick={follow} className={itemClass}>
          <span aria-hidden="true" className="w-6 text-center">
            ⌂
          </span>
          Обзор
        </NavLink>
        <p className="mt-4 mb-1 px-3 text-[11px] font-bold tracking-wider text-white/60 uppercase">
          Дома
        </p>
        <ul className="flex flex-col gap-1">
          {houses.map((house) => (
            <li key={house.key}>
              <NavLink to={`/v/${village.id}/${house.key}`} onClick={follow} className={itemClass}>
                <img src={houseArt(house.key)} alt="" className="h-6 w-6 object-contain" />
                {house.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {village.role === 'owner' && (
        <button
          type="button"
          onClick={onBuild}
          className="rounded-xl bg-meadow px-3 py-2.5 text-sm font-semibold text-forest-deep transition hover:bg-white"
        >
          + Построить дом
        </button>
      )}

      <div className="mt-auto flex flex-col gap-3 border-t border-white/10 pt-4">
        <Link
          to="/"
          onClick={follow}
          className="rounded-xl px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/10"
        >
          ← Все деревни
        </Link>
        <div className="flex items-center gap-3 px-3">
          <Avatar name={user.name} fallback={user.email} size="sm" />
          <span className="min-w-0 flex-1 truncate text-sm text-white">
            {user.name || user.email}
          </span>
          <button
            type="button"
            onClick={onLogout}
            disabled={logout.isPending}
            className="text-xs font-semibold text-white/70 hover:text-white"
          >
            Выйти
          </button>
        </div>
      </div>
    </div>
  )
}
