import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useLogin } from '@/api/auth'
import { AuthFooter } from '@/components/AuthFooter'
import { Logo } from '@/components/Logo'
import heroArt from '@/assets/art/hero.webp'

const SITE_URL = import.meta.env.VITE_SITE_URL ?? 'https://mejahub.by'

const FEATURES = ['Каталог и касса', 'Заказы и гости', 'Люди и права доступа']

function loginErrorText(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    return 'Неверная почта или пароль'
  }
  return 'Не удалось войти. Попробуйте ещё раз.'
}

export function LoginPage() {
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    login.mutate(
      { email, password },
      {
        onSuccess: () => {
          const from = (location.state as { from?: string } | null)?.from
          navigate(from && from !== '/login' ? from : '/', { replace: true })
        },
      }
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row">
      <section className="relative flex min-h-[320px] w-full flex-col justify-between overflow-hidden bg-forest-deep p-8 lg:min-h-screen lg:w-[55%] lg:p-12">
        <img
          src={heroArt}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-dark/90 via-forest-deep/30 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-dark/60 via-transparent to-transparent" />

        <a
          href={SITE_URL}
          className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-forest-deep shadow-sm backdrop-blur-md transition hover:bg-white"
        >
          <span aria-hidden="true">←</span> На главную страницу
        </a>

        <div className="relative z-10 mt-24 max-w-xl lg:mt-0">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/90 px-3 py-1 text-xs font-bold tracking-wider text-forest-deep uppercase shadow-sm">
            <span className="h-2 w-2 rounded-full bg-terracotta" />
            Деревня, открытая в Меже
          </span>
          <h2 className="mb-2 text-2xl leading-snug font-bold tracking-tight text-white drop-shadow-sm lg:text-3xl">
            Все ваши бизнесы встречаются на одной границе
          </h2>
          <p className="text-sm leading-relaxed text-white/90 drop-shadow lg:text-base">
            Ваши бизнесы — деревни. Внутри — дома для заказов, каталога и денег. У каждой деревни
            свои люди и свои ключи.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 border-t border-white/20 pt-3">
            {FEATURES.map((feature) => (
              <li
                key={feature}
                className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3 py-1 text-xs text-white/90 backdrop-blur-sm"
              >
                <span aria-hidden="true" className="text-meadow">
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex w-full flex-col justify-between bg-cream p-6 sm:p-10 lg:w-[45%] lg:p-16">
        <header className="mb-8 flex items-center justify-between">
          <Logo />
          <span className="hidden text-xs text-gray-500 sm:inline">Вход в систему</span>
        </header>

        <main className="mx-auto my-auto w-full max-w-md">
          <div className="relative rounded-2xl border border-hairline bg-white p-7 shadow-sm sm:p-9">
            <div className="absolute top-0 right-6 left-6 h-1 rounded-b-sm bg-forest" />
            <h1 className="mb-2 pt-1 text-2xl font-bold tracking-tight text-forest-deep sm:text-3xl">
              С возвращением
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-gray-600">
              Войдите, чтобы открыть свои деревни и проверить дела в домах.
            </p>

            <form className="space-y-4" onSubmit={onSubmit} noValidate={false}>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-bold tracking-wider text-gray-700 uppercase"
                >
                  Электронная почта
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-gray-300 bg-cream-light px-4 py-2.5 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-forest focus:ring-2 focus:ring-forest/20"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
                  >
                    Пароль
                  </label>
                  <Link
                    to="/forgot"
                    className="text-xs font-semibold text-forest hover:text-forest-hover"
                  >
                    Забыли пароль?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-cream-light px-4 py-2.5 pr-24 text-sm text-gray-900 transition outline-none focus:border-forest focus:ring-2 focus:ring-forest/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-gray-500 hover:text-forest"
                  >
                    {showPassword ? 'Скрыть' : 'Показать'}
                  </button>
                </div>
              </div>

              {login.isError && (
                <p
                  role="alert"
                  className="rounded-lg bg-terracotta-soft px-3 py-2 text-sm text-terracotta"
                >
                  {loginErrorText(login.error)}
                </p>
              )}

              <button
                type="submit"
                disabled={login.isPending}
                className="w-full rounded-xl bg-forest py-3 font-semibold text-white shadow-sm transition hover:bg-forest-hover disabled:cursor-wait disabled:opacity-70"
              >
                {login.isPending ? 'Входим…' : 'Войти'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              Ещё нет деревни?{' '}
              <Link to="/register" className="font-semibold text-forest hover:text-forest-hover">
                Построить первую
              </Link>
            </p>
          </div>
          <p className="mt-4 text-center text-xs text-gray-500">
            Данные каждой деревни видны только её людям
          </p>
        </main>

        <AuthFooter />
      </section>
    </div>
  )
}
