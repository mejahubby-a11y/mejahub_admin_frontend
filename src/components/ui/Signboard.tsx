import type { ReactNode } from 'react'
import { clsx } from 'clsx'

/** Wooden sign with a chapter label and a pixel title: «Глава 1 · Первая деревня». */
export function Signboard({
  title,
  chapter,
  icon,
  posts = false,
  level = 2,
  className,
}: {
  title: string
  chapter?: string
  /** Pixel icon or sprite inside the gold square. */
  icon?: ReactNode
  /** Two wooden posts under the sign (stands on the ground). */
  posts?: boolean
  level?: 1 | 2 | 3
  className?: string
}) {
  const Heading = `h${level}` as const
  return (
    <div className={clsx('mh-signboard', posts && 'mh-signboard--posts', className)}>
      {icon && (
        <span aria-hidden="true" className="mh-signboard-icon">
          {icon}
        </span>
      )}
      <div>
        {chapter && <span className="mh-signboard-chapter">{chapter}</span>}
        <Heading className="mh-signboard-title">{title}</Heading>
      </div>
    </div>
  )
}
