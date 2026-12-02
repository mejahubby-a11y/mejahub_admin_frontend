import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { clsx } from 'clsx'

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** Right side of the label row, e.g. a «Забыли пароль?» link. */
  aside?: ReactNode
  /** Inside the input on the right, e.g. the password eye. */
  trailing?: ReactNode
  /** Under the input, before the hint (e.g. a password strength meter). */
  below?: ReactNode
  hint?: string
  error?: string
}

export function Field({
  label,
  aside,
  trailing,
  below,
  hint,
  error,
  id,
  className,
  ...rest
}: FieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = `${inputId}-note`
  const note = error ?? hint
  return (
    <div className={className}>
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="mh-label">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={clsx('mh-input', trailing && 'pr-14')}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>}
      </div>
      {below}
      {note && (
        <span id={noteId} className={error ? 'mh-error' : 'mh-hint'}>
          {note}
        </span>
      )}
    </div>
  )
}

/** Pixel eye: open when the password is shown. */
function EyeIcon() {
  return (
    <svg width="18" height="12" viewBox="0 0 9 6" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#5b3a1a" d="M2 0h5v1h1v1h1v2H8v1H7v1H2V5H1V4H0V2h1V1h1z" />
      <path fill="#fffdf6" d="M2 1h5v1h1v2H7v1H2V4H1V2h1z" />
      <path fill="#2F7D32" d="M3 2h3v2H3z" />
    </svg>
  )
}

export type PasswordFieldProps = Omit<FieldProps, 'type' | 'trailing'>

/** Password input with the pixel eye toggle (aria-pressed = password is visible). */
export function PasswordField(props: PasswordFieldProps) {
  const [shown, setShown] = useState(false)
  return (
    <Field
      {...props}
      type={shown ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className="mh-eye"
          aria-label={shown ? 'Скрыть пароль' : 'Показать пароль'}
          aria-pressed={shown}
          onClick={() => setShown((value) => !value)}
        >
          <EyeIcon />
        </button>
      }
    />
  )
}
