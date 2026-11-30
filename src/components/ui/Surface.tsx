import type { HTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'
import { initials } from './styles'

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx('rounded-2xl border border-hairline bg-white shadow-sm', className)}
      {...rest}
    />
  )
}

type Tone = 'forest' | 'meadow' | 'neutral' | 'accent'

const TONES: Record<Tone, string> = {
  forest: 'bg-forest text-white',
  meadow: 'bg-meadow text-forest-deep',
  neutral: 'bg-cream-dark text-gray-700',
  accent: 'bg-terracotta-soft text-terracotta',
}

/** Small pill: column counters, statuses, step labels. */
export function Badge({
  tone = 'meadow',
  className,
  children,
}: {
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function Avatar({
  name,
  fallback,
  size = 'md',
}: {
  name: string
  fallback: string
  size?: 'sm' | 'md'
}) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'flex shrink-0 items-center justify-center rounded-full bg-meadow font-bold text-forest-deep',
        size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm'
      )}
    >
      {initials(name, fallback)}
    </span>
  )
}

export function EmptyState({
  art,
  title,
  children,
  action,
}: {
  art?: string
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <Card className="flex flex-col items-center overflow-hidden text-center">
      {art && <img src={art} alt="" className="h-56 w-full object-cover" />}
      <div className="flex max-w-md flex-col items-center gap-4 p-8">
        <div>
          <h2 className="mb-2 text-xl font-bold text-forest-deep">{title}</h2>
          {children && <div className="text-sm text-gray-600">{children}</div>}
        </div>
        {action}
      </div>
    </Card>
  )
}
