# ♞ Chess Learn

Personal chess trainer. Static React + Vite app, no backend – all progress lives in `localStorage`.

## Features

- **Openings** – 11 openings / 35 lines (5 as White, 6 as Black). You play your side; the computer answers with
  book moves and branches between variations. Green arrow + explanation for the move to play (toggle *Show hints*
  off to test yourself). Wrong moves are shown, counted and taken back. Completed lines are saved; an opening is
  completed when all its lines are done. *Play on vs engine* continues the game from the end of the line.
- **Play with coach** – game against Stockfish 19 (lite WASM, levels 1–8). The coach analyses every position:
  - select a piece → each target square is colored by move quality (best → blunder),
  - hanging pieces are outlined in red,
  - after a mistake/blunder the game pauses: **Take back** or continue,
  - hint (best move), eval bar, annotated move list, take back any time.
- **Progress** – lines learned, finished games (with PGN copy), export/import backup, reset.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run validate   # checks every opening line is legal chess
npm run build
```

Add or edit openings in `src/data/openings.ts` (SAN moves, `{comments}` after a move are shown as explanations).

## Deploy (GitHub Pages)

1. Push to a GitHub repo on the `main` branch.
2. Repo **Settings → Pages → Source: GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on each push.

Stockfish (GPLv3) is bundled in `public/engine/` – see `public/engine/Copying.txt`.
