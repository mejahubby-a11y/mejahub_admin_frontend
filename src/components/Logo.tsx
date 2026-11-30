import { clsx } from 'clsx'

/** Roof over a split boundary line — «межа». */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        'flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white shadow-sm',
        className
      )}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 11L12 4L20 11" strokeWidth="2.2" />
        <path d="M7 11V14M17 11V14" strokeWidth="1.8" />
        <path d="M3 18H9M15 18H21" strokeWidth="2.4" />
        <circle cx="12" cy="18" r="1.2" fill="currentColor" />
      </svg>
    </span>
  )
}

export function Logo({ tagline = 'Помощник владельца' }: { tagline?: string }) {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark />
      <span className="flex flex-col">
        <span className="font-heading text-xl font-bold tracking-tight text-forest-deep">
          MejaHub
        </span>
        <span className="-mt-0.5 text-[11px] font-semibold tracking-wider text-forest/80 uppercase">
          {tagline}
        </span>
      </span>
    </span>
  )
}
