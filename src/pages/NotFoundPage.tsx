import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/Logo'

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream p-8 text-center">
      <LogoMark />
      <h1 className="text-2xl font-bold text-forest-deep">Такой страницы нет</h1>
      <p className="max-w-sm text-sm text-gray-600">
        Возможно, ссылка устарела или страница ещё не построена.
      </p>
      <Link
        to="/"
        className="rounded-xl bg-forest px-5 py-2.5 font-semibold text-white hover:bg-forest-hover"
      >
        В кабинет
      </Link>
    </main>
  )
}
