import type { HTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'
import { initials } from './styles'

/** Paper card with a hard wooden edge: list rows, data blocks. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('mh-card', className)} {...rest} />
}

export interface WoodPanelProps extends HTMLAttributes<HTMLElement> {
  /** Inner paper: cream (forms) or parchment (side panels). */
  tone?: 'cream' | 'parchment'
  /** Thinner frame for small side blocks. */
  thin?: boolean
  as?: 'div' | 'section' | 'article' | 'aside'
}

/** The 9-slice wooden frame from the landing: forms, save slots, side panels. */
export function WoodPanel({
  tone = 'cream',
  thin = false,
  as: Tag = 'div',
  className,
  ...rest
}: WoodPanelProps) {
  return (
    <Tag
      className={clsx(
        'mh-wood',
        tone === 'parchment' && 'mh-wood--parchment',
        thin && 'mh-wood--thin',
        className
      )}
      {...rest}
    />
  )
}

export type ChipTone = 'meadow' | 'gold' | 'red' | 'forest'

/** Small pixel tag: counters, statuses, house names. */
export function Chip({
  tone = 'meadow',
  className,
  children,
}: {
  tone?: ChipTone
  className?: string
  children: ReactNode
}) {
  return (
    <span className={clsx('mh-chip', tone !== 'meadow' && `mh-chip--${tone}`, className)}>
      {children}
    </span>
  )
}

/** Square pixel portrait: an image (the traveller) or initials. */
export function Avatar({
  name,
  fallback,
  image,
  size = 'md',
}: {
  name: string
  fallback: string
  image?: string
  size?: 'sm' | 'md'
}) {
  return (
    <span
      aria-hidden="true"
      className={clsx('mh-avatar', size === 'sm' && 'mh-avatar--sm')}
      style={image ? { backgroundImage: `url(${image})` } : undefined}
    >
      {!image && initials(name, fallback)}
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
    <WoodPanel as="section" className="flex flex-col items-center gap-5 text-center">
      {art && <img src={art} alt="" className="mh-pixelated h-48 w-auto max-w-full" />}
      <div className="flex max-w-md flex-col items-center gap-4">
        <div>
          <h2 className="mb-3 font-pixel text-sm leading-relaxed text-ink">{title}</h2>
          {children && <div className="text-sm text-muted">{children}</div>}
        </div>
        {action}
      </div>
    </WoodPanel>
  )
}
