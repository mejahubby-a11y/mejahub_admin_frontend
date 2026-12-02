import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLogout } from '@/api/auth'
import { Logo } from '@/components/Logo'
import { Avatar, Button, ElderSays, WoodPanel } from '@/components/ui'
import { useCurrentUser } from '@/lib/currentUser'

/** Wooden header with the signed-in admin; only users with role=admin see the content. */
export function AdminShell({ children }: { children: ReactNode }) {
  const user = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()

  const onLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })
  }

  return (
    <div className="mh-ground-meadow min-h-screen">
      <header className="mh-drawer-head">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <Logo tone="light" tagline="Админка платформы" />
          <div className="flex items-center gap-3 text-[#fff6dc]">
            <span className="hidden text-right text-sm sm:block">
              <span className="block font-semibold">{user.name || user.email}</span>
              {user.name && <span className="block text-xs text-[#f6dfb5]">{user.email}</span>}
            </span>
            <Avatar name={user.name} fallback={user.email} />
            <Button variant="ghost" size="sm" onClick={onLogout} loading={logout.isPending}>
              Выйти
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {user.role === 'admin' ? (
          children
        ) : (
          <WoodPanel as="section" className="mx-auto max-w-xl">
            <h1 className="mb-4 font-pixel text-base leading-relaxed text-ink">Нет доступа</h1>
            <ElderSays
              typing={false}
              text="Сюда пускают только администраторов платформы. Кабинет владельца — на основном сайте."
            />
          </WoodPanel>
        )}
      </main>
    </div>
  )
}
