import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, parseSettings } from './settings'

describe('parseSettings', () => {
  it('starts with sound off', () => {
    expect(parseSettings(null).sound).toBe(false)
  })
  it('reads saved values', () => {
    expect(parseSettings('{"sound":true,"frets":22,"labels":"intervals","accidental":"flat","theme":"dark"}')).toEqual({
      sound: true,
      frets: 22,
      labels: 'intervals',
      accidental: 'flat',
      theme: 'dark',
    })
  })
  it('falls back to defaults for broken or unknown values', () => {
    expect(parseSettings('not json')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{"frets":19,"labels":"solfege","theme":"pink"}')).toEqual(DEFAULT_SETTINGS)
  })
})
