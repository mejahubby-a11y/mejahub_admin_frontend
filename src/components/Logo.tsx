import { clsx } from 'clsx'
import logo from '@/assets/pixel/logo.png'

/** Leaf-gate mark — the same as on the landing and the favicon. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src={logo}
      alt=""
      aria-hidden="true"
      className={clsx(
        'mh-pixelated h-11 w-11 shrink-0 drop-shadow-[2px_2px_0_rgb(0_0_0_/_0.3)]',
        className
      )}
    />
  )
}

/** tone="light" — on the wooden header and dark map; "dark" — on paper. */
export function Logo({
  tagline = 'Помощник владельца',
  tone = 'dark',
}: {
  tagline?: string
  tone?: 'dark' | 'light'
}) {
  const light = tone === 'light'
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark />
      <span className="flex flex-col">
        <span
          className={clsx(
            'font-pixel text-[13px] leading-none',
            light ? 'text-[#fff6dc] [text-shadow:2px_2px_0_#10291f]' : 'text-forest-deep'
          )}
        >
          MejaHub
        </span>
        {tagline && (
          <span
            className={clsx(
              'mt-1.5 text-[11px] leading-tight font-semibold',
              light ? 'text-[#f6dfb5]' : 'text-muted'
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  )
}
