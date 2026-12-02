import { useEffect, useState } from 'react'
import { clsx } from 'clsx'

/** Sprite sheet `elder.webp`: 7 frames — 0–3 talk, 4 idle, 5–6 blink. */
const TALK = [0, 1, 2, 1, 3, 1]
const IDLE = 4
const BLINK = [5, 6, 5]
/** While typing: 3 letters per 40ms tick, mouth moves every 3 ticks. */
const TYPE_TICK = 40
const TYPE_DELAY = 12
const LETTERS_PER_TICK = 3
/** After typing: one frame per 120ms, a blink every 30 frames. */
const IDLE_TICK = 120
const BLINK_EVERY = 30

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export interface ElderSaysProps {
  text: string
  who?: string
  /** Type the line letter by letter (off → the line is shown at once). */
  typing?: boolean
  /** Shows a ✕ that hides the hint. */
  onClose?: () => void
  className?: string
}

/** The elder: pixel face that talks while the line is typed, then blinks now and then. */
export function ElderSays(props: ElderSaysProps) {
  // A new line starts typing from scratch.
  return <ElderLine key={props.text} {...props} />
}

function ElderLine({ text, who = 'Староста', typing = true, onClose, className }: ElderSaysProps) {
  const [motion] = useState(() => !prefersReducedMotion())
  const typed = motion && typing
  const [tick, setTick] = useState(0)
  const count = typed
    ? Math.min(text.length, Math.max(0, (tick - TYPE_DELAY) * LETTERS_PER_TICK))
    : text.length
  const done = count >= text.length

  useEffect(() => {
    if (!motion) return
    const id = window.setInterval(() => setTick((t) => t + 1), done ? IDLE_TICK : TYPE_TICK)
    return () => window.clearInterval(id)
  }, [motion, done])

  let frame = IDLE
  if (motion && !done && tick >= TYPE_DELAY) {
    frame = TALK[Math.floor(tick / 3) % TALK.length]
  } else if (motion && done) {
    const phase = tick % BLINK_EVERY
    if (phase >= BLINK_EVERY - BLINK.length) frame = BLINK[phase - (BLINK_EVERY - BLINK.length)]
  }

  return (
    <aside
      aria-label={who}
      className={clsx('mh-elder', onClose && 'mh-elder--closable', className)}
    >
      <div className="mh-elder-face">
        <span
          aria-hidden="true"
          data-frame={frame}
          className="mh-elder-sprite"
          style={{ backgroundPosition: `${(frame * 100) / 6}% 0` }}
        />
      </div>
      <div className="mh-elder-bubble">
        <div className="mh-elder-who">{who}</div>
        <p className="mh-elder-line">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {text.slice(0, count)}
            {!done && <span className="mh-caret" />}
          </span>
        </p>
        {onClose && (
          <button
            type="button"
            className="mh-elder-close"
            aria-label="Скрыть подсказку"
            onClick={onClose}
          >
            ✕
          </button>
        )}
      </div>
    </aside>
  )
}
