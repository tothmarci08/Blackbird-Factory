/**
 * A tiny plucked-string synth (Karplus-Strong), so the app needs no sound files.
 *
 * Nothing here checks the sound setting: callers go through useSound(), which does.
 * The AudioContext is only created on the first pluck, because browsers only allow
 * audio after the user has clicked something.
 */
import { frequency, type Midi } from '../music'

let ctx: AudioContext | null = null
const buffers = new Map<Midi, AudioBuffer>()

function audio(): AudioContext | null {
  if (!ctx) {
    try {
      ctx = new AudioContext()
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Renders one plucked note into a buffer: a burst of noise fed through a decaying delay line. */
function render(ac: AudioContext, midi: Midi): AudioBuffer {
  const cached = buffers.get(midi)
  if (cached) return cached

  const rate = ac.sampleRate
  const period = Math.round(rate / frequency(midi))
  const length = Math.floor(rate * 2.2)
  const buffer = ac.createBuffer(1, length, rate)
  const d = buffer.getChannelData(0)

  for (let i = 0; i < period; i++) d[i] = Math.random() * 2 - 1
  for (let i = 1; i < period; i++) d[i] = (d[i]! + d[i - 1]!) / 2 // soften the attack
  const decay = midi > 60 ? 0.994 : 0.997
  for (let i = period; i < length; i++) d[i] = decay * 0.5 * (d[i - period]! + d[i - period - 1 >= 0 ? i - period - 1 : 0]!)

  let peak = 0
  for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(d[i]!))
  if (peak > 0) for (let i = 0; i < length; i++) d[i]! /= peak

  buffers.set(midi, buffer)
  return buffer
}

/** Plays one note now, or `delay` seconds from now. */
export function pluck(midi: Midi, delay = 0, volume = 0.35): void {
  const ac = audio()
  if (!ac) return
  const src = ac.createBufferSource()
  const gain = ac.createGain()
  src.buffer = render(ac, midi)
  gain.gain.value = volume
  src.connect(gain).connect(ac.destination)
  src.start(ac.currentTime + delay)
}
