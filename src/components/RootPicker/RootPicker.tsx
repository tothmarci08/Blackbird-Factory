import { PITCH_CLASSES } from '../../music'
import './RootPicker.css'

interface RootPickerProps {
  root: number
  onPick: (pc: number) => void
  /** How to write each root on this page: the same fret is Db in Db major but C# in C# minor. */
  nameOf: (pc: number) => string
}

export function RootPicker({ root, onPick, nameOf }: RootPickerProps) {
  return (
    <div className="root-picker" role="group" aria-label="Choose a root note">
      {PITCH_CLASSES.map((pc) => (
        <button key={pc} type="button" className="root-picker__btn" aria-pressed={pc === root} onClick={() => onPick(pc)}>
          {nameOf(pc)}
        </button>
      ))}
    </div>
  )
}
