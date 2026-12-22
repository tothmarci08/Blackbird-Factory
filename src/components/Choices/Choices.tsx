import './Choices.css'

interface ChoicesProps<T extends string> {
  /** A short heading in front of the row. */
  label: string
  /** Keep the label for screen readers only, when a heading above already says it. */
  hideLabel?: boolean
  options: readonly { id: T; name: string }[]
  /** The chosen option. It may be in another row, in which case none is highlighted here. */
  value: T | null
  onPick: (id: T) => void
}

/** A labelled row of pill buttons, used to pick a chord type, scale or progression. */
export function Choices<T extends string>({ label, hideLabel, options, value, onPick }: ChoicesProps<T>) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {!hideLabel && <span className="choices__label">{label}</span>}
      {options.map((o) => (
        <button key={o.id} type="button" className="choices__btn" aria-pressed={o.id === value} onClick={() => onPick(o.id)}>
          {o.name}
        </button>
      ))}
    </div>
  )
}
