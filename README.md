# Guitarmaxx

A visual music theory companion for guitar. It explains one idea at a time, shows it on the fretboard, and sends you back to the guitar to play it.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints, http://localhost:5173/Blackbird-Factory/.

## Other commands

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm test`        | Runs the unit tests for the music logic.              |
| `npm run build`   | Type checks and builds the site into `dist/`.         |
| `npm run preview` | Serves the built site locally to check it.            |

## Publishing

Every merge into `main` builds the app and publishes it to GitHub Pages. To turn this on once, go to the repo's
**Settings > Pages** and set **Source** to **GitHub Actions**.

See [CLAUDE.md](CLAUDE.md) for the goals, design principles and code layout.
