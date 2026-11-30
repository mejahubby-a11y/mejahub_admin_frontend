import { useEffect, useId, type ReactNode } from 'react'
import { clsx } from 'clsx'

export function Toggle({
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
      className={clsx(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-60',
        checked ? 'bg-forest' : 'bg-gray-300'
      )}
    >
      <span
        className={clsx(
          'inline-block h-5 w-5 rounded-full bg-white shadow transition',
          checked ? 'translate-x-5' : 'translate-x-0.5'
        )}
      />
    </button>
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
    <div role="tablist" aria-label={label} className="flex gap-1 border-b border-hairline">
      {items.map((item) => {
        const active = item.key === value
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.key)}
            className={clsx(
              '-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition',
              active
                ? 'border-forest text-forest-deep'
                : 'border-transparent text-gray-500 hover:text-forest-deep'
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="rounded-full bg-meadow px-2 text-xs text-forest-deep">
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Onboarding progress: «1. Аккаунт ✓ — 2. Деревня ✓ — 3. Дома». */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current
        return (
          <li key={step} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true" className="h-px w-6 bg-hairline" />}
            <span
              aria-current={active ? 'step' : undefined}
              className={clsx(
                'rounded-full px-3 py-1 font-semibold',
                active && 'bg-forest text-white',
                done && 'bg-meadow text-forest-deep',
                !active && !done && 'bg-cream-dark text-gray-500'
              )}
            >
              {index + 1}. {step}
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
        className="absolute inset-0 bg-forest-dark/30"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-full w-full max-w-[420px] flex-col bg-white shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <h2 id={titleId} className="text-lg font-bold text-forest-deep">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg px-2 py-1 text-gray-500 hover:bg-cream hover:text-forest-deep"
          >
            ✕
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-hairline px-6 py-4">{footer}</footer>}
      </aside>
    </div>
  )
}
