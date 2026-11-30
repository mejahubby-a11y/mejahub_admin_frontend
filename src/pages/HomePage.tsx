import { useNavigate } from 'react-router-dom'
import { useLogout } from '@/api/auth'
import { Logo } from '@/components/Logo'
import { useCurrentUser } from '@/lib/currentUser'
import { art, Avatar, Button, EmptyState } from '@/components/ui'

/** Cabinet shell. The real «Мои деревни» list arrives with the villages API. */
export function HomePage() {
  const user = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()

  const onLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })
  }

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

      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="mb-6 text-3xl font-bold tracking-tight text-forest-deep">Мои деревни</h1>
        <EmptyState art={art.meadow} title="Здесь пока пусто">
          Скоро здесь можно будет построить первую деревню — выбрать тип бизнеса и нужные дома.
        </EmptyState>
      </main>
    </div>
  )
}
