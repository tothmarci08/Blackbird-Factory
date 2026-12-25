import type { ReactNode } from 'react'
import { useExplore } from '../../explore/ExploreContext'
import {
  explainNumber, explainQuality, fretCount, fretMultiplier, hertzText, labelSemitones, pitchOfName, ratioOf, spellTones, toneColorVar, toneName,
  tones,
} from '../../music'
import { usePlayNotes, useSettings } from '../../settings/SettingsContext'
import { Explained } from '../Explained/Explained'
import { Waves } from '../Waves/Waves'
import { INTERVAL_SOUND } from './intervalCopy'
import './IntervalCard.css'

interface IntervalCardProps {
  lowName: string
  /** MIDI number of the lower note, so the hertz match the chord on the page. */
  lowMidi: number
  lowHertz: number
  /** The interval, for example "b3". */
  label: string
  /** Colours of the two notes on this page. */
  lowColor: string
  highColor: string
  /** What this note does in the chord, shown first. */
  role?: ReactNode
  /** Leaves out the link to the interval's own page, for use on that page. */
  isOwnPage?: boolean
}

/** One interval explained in full: where its name comes from, its hertz, and why it sounds the way it does. */
export function IntervalCard({ lowName, lowMidi, lowHertz, label, lowColor, highColor, role, isOwnPage }: IntervalCardProps) {
  const { hrefTo } = useExplore()
  const { settings } = useSettings()
  const playNotes = usePlayNotes()
  const semitones = labelSemitones(label)
  const highName = spellTones(lowName, tones(label))[0]!.name
  const highHertz = lowHertz * fretMultiplier(semitones)
  const { upper, lower } = ratioOf(semitones)
  const name = toneName(label)
  const sound = INTERVAL_SOUND[semitones]!
    .replaceAll('{low}', lowName)
    .replaceAll('{high}', highName)
    .replaceAll('{wobble}', String(Math.round(highHertz - lowHertz)))

  return (
    <section className="interval-card">
      <h4>
        <span className="interval-card__dot" style={{ background: lowColor }}>{lowName}</span>
        <span aria-hidden="true">to</span>
        <span className="interval-card__dot" style={{ background: highColor }}>{highName}</span>
        {isOwnPage ? name : <a href={hrefTo({ page: 'intervals', root: pitchOfName(lowName), interval: label })}>{name}</a>}
        <small>{fretCount(semitones)}</small>
      </h4>
      {role && <p>{role}</p>}
      <p>
        <b>The name.</b> {explainNumber(lowName, label)} <Explained>{explainQuality(label)}</Explained>
      </p>
      <p>
        <b>In hertz.</b> {lowName} is {hertzText(lowHertz)}, {highName} is {hertzText(highHertz)}. That is{' '}
        {(highHertz / lowHertz).toFixed(2)} times as fast, {semitones === 6 ? 'which is not close to any simple fraction' : `very close to ${upper}/${lower}`}.
      </p>
      <Waves notes={[{ name: lowName, semitones: 0, color: lowColor }, { name: highName, semitones, color: highColor }]} />
      <p>
        <b>Why it sounds that way.</b> <Explained>{sound}</Explained>
      </p>
      {settings.sound && (
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => playNotes([lowMidi, lowMidi + semitones, lowMidi, lowMidi + semitones], 0.6)}
        >
          Hear the two notes
        </button>
      )}
    </section>
  )
}

/** The usual colour of an interval, for pages without a chord. */
export function intervalColors(label: string) {
  return { lowColor: 'var(--interval-root)', highColor: toneColorVar(label) }
}
