import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { inputClass } from './styles'

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** Right side of the label row, e.g. a «Забыли пароль?» link. */
  aside?: ReactNode
  /** Inside the input on the right, e.g. a show/hide toggle. */
  trailing?: ReactNode
  hint?: string
  error?: string
}

export function Field({ label, aside, trailing, hint, error, id, className, ...rest }: FieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = `${inputId}-note`
  const note = error ?? hint
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between">
        <label
          htmlFor={inputId}
          className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
        >
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={clsx(inputClass, trailing && 'pr-24')}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>}
      </div>
      {note && (
        <p
          id={noteId}
          className={clsx('mt-1.5 text-xs', error ? 'text-terracotta' : 'text-gray-500')}
        >
          {note}
        </p>
      )}
    </div>
  )
}
