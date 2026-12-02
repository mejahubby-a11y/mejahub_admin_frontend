import { useLogout } from '@/api/auth'
import { Logo } from '@/components/Logo'
import { Avatar, Button, Chip, WoodPanel } from '@/components/ui'
import { useCurrentUser } from '@/lib/currentUser'
import { useNavigate } from 'react-router-dom'

const SECTIONS = [
  { title: 'Бизнесы', text: 'Все деревни платформы, их владельцы, блокировка и разблокировка.' },
  { title: 'Подписки', text: 'Тарифы, статусы и сроки оплаты по каждому бизнесу.' },
]

/** Platform admin home. Sections arrive with the superadmin API (ClickUp 1amrxayk39a / 39b). */
export function AdminHomePage() {
  const user = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()

  const onLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })
  }

  return (
    <div className="mh-ground-meadow min-h-screen">
      <header className="mh-drawer-head">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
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

      <main className="mx-auto max-w-6xl px-6 py-8">
        <WoodPanel as="section">
          <h1 className="mb-3 font-pixel text-lg leading-relaxed text-ink">Админка MejaHub</h1>
          <p className="mb-6 max-w-2xl text-muted">
            Здесь вы управляете платформой: бизнесами владельцев и их подписками. Кабинет владельца
            бизнеса живёт на основном сайте.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SECTIONS.map((section) => (
              <li key={section.title} className="mh-card p-4">
                <div className="mb-2 flex items-center gap-2">
                  <h2 className="font-pixel text-xs text-ink">{section.title}</h2>
                  <Chip tone="gold">скоро</Chip>
                </div>
                <p className="text-sm text-muted">{section.text}</p>
              </li>
            ))}
          </ul>
        </WoodPanel>
      </main>
    </div>
  )
}
