import { clsx } from 'clsx'

/**
 * primary — the main move («Войти ▶»), wood — secondary pixel action,
 * light — paper button (Google, «◀ Назад»), danger — destructive confirm,
 * ghost — plain text link-like button (Выйти).
 */
export type ButtonVariant = 'primary' | 'wood' | 'light' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

/** Class list for a pixel button; also used on links that look like buttons. */
export function buttonClass({
  variant = 'primary',
  size = 'md',
  block = false,
}: { variant?: ButtonVariant; size?: ButtonSize; block?: boolean } = {}): string {
  return clsx(
    'mh-btn',
    variant !== 'primary' && `mh-btn--${variant}`,
    size !== 'md' && `mh-btn--${size}`,
    block && 'mh-btn--block'
  )
}
