import { useNavigate } from 'react-router-dom'
import { useLogout } from '@/api/auth'
import { Logo } from '@/components/Logo'
import { useCurrentUser } from '@/lib/currentUser'
import meadowArt from '@/assets/art/meadow.webp'

function initials(name: string, email: string): string {
  const source = name.trim() || email
  const parts = source.split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)
  return letters.toUpperCase()
}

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
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-meadow text-sm font-bold text-forest-deep"
          >
            {initials(user.name, user.email)}
          </span>
          <button
            type="button"
            onClick={onLogout}
            disabled={logout.isPending}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-cream hover:text-forest-deep"
          >
            Выйти
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="mb-6 text-3xl font-bold tracking-tight text-forest-deep">Мои деревни</h1>
        <section className="flex flex-col items-center overflow-hidden rounded-2xl border border-hairline bg-white text-center shadow-sm">
          <img src={meadowArt} alt="" className="h-56 w-full object-cover" />
          <div className="max-w-md p-8">
            <h2 className="mb-2 text-xl font-bold text-forest-deep">Здесь пока пусто</h2>
            <p className="text-sm text-gray-600">
              Скоро здесь можно будет построить первую деревню — выбрать тип бизнеса и нужные дома.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
