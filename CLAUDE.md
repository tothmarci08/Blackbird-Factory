# Guitarmaxx

Read this first in every session. It holds the owner's goals, the agreed plan, and how the code is organised.

## What we're building

Guitarmaxx is a visual music theory companion for the guitar. It sits on the music stand, explains one idea at a
time, shows it on the fretboard, and sends the player back to the guitar to play it. The goal is to make chords,
scales, keys and progressions feel intuitive, so the owner can understand the songs they love and write their own.

The full plan lives in the "Guitarmaxx plan" doc in the Claude project. Its essentials are below.

## Owner's preferences (fixed decisions)

- **Laptop first.** Design for a laptop screen. Tablets and phones only need to work.
- **English** UI and **English note names**: C D E F G A B with ♯/♭ (B, never H).
- **Standard tuning** (E A D G B E), **right-handed**: nut on the left, low E string drawn at the bottom.
- **Sound is optional**: off by default, one switch turns it on. When on, clicking a note or chord plays it.
- **No standard notation.** Only the fretboard, note names and intervals.
- **No audio examples.** The built-in plucked-string synth is the only sound.
- **No screen quizzes, scores or streaks.** Practice happens on the guitar, as "On the guitar" tasks.
- **Day and night mode**, with a small switch in the header. Follows the computer until switched. Every colour needs both versions.
- **Explanations go under the visuals**, in clearly separate blocks. The fretboard carries the idea, the text explains what you're looking at.

## Design principles

1. **Guitar first.** Every topic ends with tasks done on the guitar, not on the screen.
2. **Understand the why**, down to the physics. Never just "this is the shape": say which notes it's made of, why, and what that does to the sound.
3. **Visual first, then words**, in plain language.
4. **Each topic builds on the last.** Explain new ideas with ones already covered (chords as stacked intervals, keys as chords built from a scale).
5. **Readable from a metre away.** Big fretboard, big labels (body text 17px, fretboard labels 15px or more).
6. **Style-neutral.** The theory behind most Western popular music, not tied to one band or genre.
7. **Consistent colours.** Each interval has one colour everywhere in the app (see below).

### Interval colours

Defined once in `src/styles/tokens.css` and mapped in `src/music/tones.ts` (`toneColorVar`, by scale step) and `src/music/intervals.ts` (`intervalColorVar`, by half steps). Never hard-code them elsewhere.

| Interval      | Colour | Token                     |
| ------------- | ------ | ------------------------- |
| Root (1)      | red    | `--interval-root`         |
| 2nd / 9th     | orange | `--interval-second`       |
| 3rd (b3, 3)   | blue   | `--interval-third`        |
| 4th / 11th    | teal   | `--interval-fourth`       |
| b5, #4, #5    | purple | `--interval-flat5`        |
| 5th           | green  | `--interval-fifth`        |
| 6th / 13th    | pink   | `--interval-sixth`        |
| 7th (b7, 7)   | gold   | `--interval-seventh`      |

## Topic page layout (from milestone 3)

1. The idea in one sentence.
2. The fretboard, full width, labels switchable between note names and intervals.
3. The building blocks: the notes as coloured circles, plus a 12-note ruler.
4. Explanation in layers: what it is, why it sounds that way, where you'll meet it, go deeper (folded away).
5. On the guitar: 2 to 4 tasks, easy to hard, which can be ticked off.
6. Connections: "builds on" and "leads to" links.

## Theory path (10 modules)

1. The neck as a map 2. Intervals 3. The major scale 4. Chords 5. Richer chords 6. Keys 7. Progressions
8. Pentatonic, blues and riffs 9. Melody 10. Modes and song analysis.

## Build order

1. **Foundation** (done in the first PR): Vite project, music-logic module with tests, Fretboard component, sound toggle, GitHub Pages deploy, the Neck page.
2. **Explore tools** (done in the second PR): rebuild the prototype's Neck, Chords, Scales and Circle of fifths pages properly, plus settings.
3. **Topic page template**, tested with "The minor chord".
4. Modules 1 to 4. 5. Modules 5 to 7 plus the progression builder. 6. Modules 8 to 10. 7. Polish.

The owner reviews each milestone before the next one starts. Lesson text is reviewed topic by topic.

## Tech stack

- React 19 + TypeScript (strict) + Vite. Plain CSS with custom properties, no CSS framework.
- Fretboard and diagrams are hand-written SVG components.
- Music logic is a small pure TypeScript module with Vitest unit tests.
- Sound: Web Audio Karplus-Strong synth (`src/sound/synth.ts`), no audio files.
- Settings and progress are saved in `localStorage`. No accounts, no server.
- Hosted on GitHub Pages at `/Blackbird-Factory/` (see `base` in `vite.config.ts`), deployed on every merge to `main`.

## Code layout

```
src/
  music/            pure music logic (+ *.test.ts): notes, intervals, tuning, tones (chord and scale notes),
                    spelling (Eb or D#), acoustics (hertz, ratios, overtones, 5ths), chords, voicings (playable shapes), scales, keys
  components/
    Fretboard/      the neck as SVG; geometry.ts holds the tested layout maths
    BoardBand/      the full-width neck with its caption and shape buttons, used by every Explore page
    BuildingBlocks/ notes as circles with the gaps between them
    IntervalCard/   one interval explained: its name, hertz, waves, and why it sounds that way
    Lessons/        the explanations under the neck: numbered cards with a picture, the text and an "In short"
    Waves/ FifthsChain/ OvertoneRow/ OvertoneMatch/ ScaleFormula/ (a formula held against the major scale)
    ChangeList/     what each note does from chord to chord
    ShapeBreakdown/ a chord shape, string by string
    Explained/      turns music words in a text into buttons that explain them, and the small window they open
    ThemeSwitch/    the day and night switch in the header
    NoteRuler/ ChordDiagram/ CircleOfFifths/ RootPicker/ Choices/ Segmented/
  explore/          the chosen page, root, chord, scale and key, kept in the address (#/chords?root=C&type=min)
  settings/         Settings type, localStorage parsing, React context, useSound(), usePlayNotes()
  glossary/         terms.ts: every music word, what it means and why it is called that. Feeds Explained and the Words page
  sound/            plucked-string synth
  pages/            neck, intervals, chords, scales, circle, words, settings. Texts sit in chordCopy.ts, scaleCopy.ts, progressions.ts
  pages/shared/     dots for chords and scales, generated sentences, shared page layout CSS
  styles/           tokens.css (all colours) and global.css
```

## Conventions

- Music logic stays pure (no React, no DOM) and every new function gets a unit test.
- Pitch classes are 0 to 11 from C. Notes with an octave are MIDI numbers (60 = middle C). Strings are 0 (low E) to 5 (high e).
- The Fretboard component only draws the marks it is given. Pages decide what to show.
- Note names of chords, scales and keys come from `spell()`, never from `noteName()`, so C minor has an Eb and not a D#.
  The sharps/flats setting only decides ties and the Neck page.
- Link to a chord, scale or key with `hrefTo()` from `useExplore()`.
- Play sounds through `useSound()` or `usePlayNotes()`, which respect the sound setting. Never call the synth directly from a page.
- **Explain, don't just describe.** Never only say a sound is "dark" or "tense". Say why: use hertz, simple ratios (3 : 2), how
  often waves meet, and how far each note is from a calm one. Never drop a term like "minor 3rd" without explaining or linking it.
- **Explain every name.** When a music word or naming tradition appears, say what it means and why it is called that. Add new words to
  `src/glossary/terms.ts` with a `match`, and they are linked automatically in every `Lessons` card and `<Explained>` text. Hedge
  where the history is unclear.
- **Show how to hold it on the main neck.** Chords and scale positions pass a `hand` to `BoardBand` (rings, finger numbers, barre, ×). One
  shape at a time, the most common first, with the others as buttons above the neck. Fingers come from `src/music/fingering.ts`.
- **Go deep.** The owner wants explanations that build up full understanding. Work out an example with the real notes on screen,
  say why at every step, and link to what it builds on. One idea per `Lessons` card, in an order where each builds on the last.
- Write explanations with `{b3}` or `{b3:hz}` placeholders and `fillText()`, so they name the real notes on screen.
- Physics claims must be true. Say so when a feeling is partly habit, and when frets only come close to a ratio.
- Keep text plain and friendly, in short sentences. Avoid jargon until it has been introduced.
- Work in small commits on a feature branch, and open a pull request for the owner to try before merging.

## Commands

```
npm install        # once, after cloning or pulling new dependencies
npm run dev        # local dev server, open the URL it prints
npm test           # unit tests
npm run build      # type check + production build into dist/
```
