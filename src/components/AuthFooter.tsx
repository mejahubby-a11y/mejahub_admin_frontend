const SITE_URL = import.meta.env.VITE_SITE_URL ?? 'https://mejahub.by'

const LINKS = [
  { label: 'Помощь', path: '/help' },
  { label: 'Правила', path: '/terms' },
  { label: 'Конфиденциальность', path: '/privacy' },
]

export function AuthFooter() {
  return (
    <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-gray-500 sm:flex-row">
      <span>© {new Date().getFullYear()} MejaHub</span>
      <nav className="flex gap-4">
        {LINKS.map((link) => (
          <a key={link.path} href={`${SITE_URL}${link.path}`} className="hover:text-forest">
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  )
}
