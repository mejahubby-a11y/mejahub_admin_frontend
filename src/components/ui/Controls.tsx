import { useEffect, useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { clsx } from 'clsx'

/** Pixel on/off switch (role="switch"). */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="mh-switch"
    />
  )
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Text next to the box; may contain links. */
  children: ReactNode
}

/** Pixel checkbox with a label: «Запомнить меня», accepting the rules. */
export function Checkbox({ children, className, ...rest }: CheckboxProps) {
  return (
    <label className={clsx('mh-check', className)}>
      <input type="checkbox" {...rest} />
      <span>{children}</span>
    </label>
  )
}

export interface TabItem<K extends string> {
  key: K
  label: string
  count?: number
}

export function Tabs<K extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: TabItem<K>[]
  value: K
  onChange: (key: K) => void
  label: string
}) {
  return (
    <div role="tablist" aria-label={label} className="mh-tabs">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={item.key === value}
          onClick={() => onChange(item.key)}
          className="mh-tab"
        >
          {item.label}
          {item.count !== undefined && <span className="mh-chip mh-chip--gold">{item.count}</span>}
        </button>
      ))}
    </div>
  )
}

/**
 * Registration / onboarding progress: «1 Аккаунт ✓ — 2 Деревня — 3 Дома».
 * tone="wood" is for the wooden header bar.
 */
export function Stepper({
  steps,
  current,
  tone = 'paper',
  label = 'Шаги',
}: {
  steps: string[]
  current: number
  tone?: 'paper' | 'wood'
  label?: string
}) {
  return (
    <ol aria-label={label} className={clsx('mh-stepper', tone === 'wood' && 'mh-stepper--wood')}>
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current
        return (
          <li key={step}>
            {index > 0 && <span aria-hidden="true" className="mh-stepper-line" />}
            <span
              aria-current={active ? 'step' : undefined}
              className={clsx('mh-step', done && 'mh-step--done', active && 'mh-step--on')}
            >
              {index + 1} {step}
              {done && ' ✓'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Right side panel (≈420px) used instead of modals for details and side forms. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        data-testid="drawer-backdrop"
        className="absolute inset-0 bg-forest-dark/45"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="mh-drawer relative flex h-full w-full max-w-[420px] flex-col"
      >
        <header className="mh-drawer-head flex items-center justify-between gap-3 px-6 py-4">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="mh-elder-close static shrink-0"
          >
            ✕
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="mh-drawer-foot px-6 py-4">{footer}</footer>}
      </aside>
    </div>
  )
}
