# ToggleMaze

A browser maze where feature flags are the core mechanic: flipping flags opens, closes, or reroutes paths to reach the flag.

## Quick start

```bash
npm install
npm run dev      # dev server (Vite)
npm test         # run the Vitest suite
npm run build    # typecheck + production build + core library emit
```

Open the printed local URL in a browser. Use arrow keys / WASD, click adjacent cells, or swipe to move; click gates or the flag panel to toggle flags. Reach the goal to win.

## How it works

- **Seeded generation** — `generateMaze(width, height, seed)` uses a deterministic PRNG (mulberry32) so the same seed always produces the same maze.
- **Flag-gated paths** — `generateFlags(maze, seed, count)` places gates on corridors; a gate is passable only when its flag is ON (see `isConnectedWithFlags`).
- **Game state machine** — `createGame`, `move`, `toggleFlag`, `toggleGateAt`, `reset`, `isAtGoal` in `src/core/game.ts`. All updates are immutable; reaching the goal sets `won` and blocks further moves.
- **Levels & shareable URLs** — `LEVELS` (Easy/Medium/Hard), `parseSeedFromUrl` / `buildShareUrl` / `levelToParams`. The app syncs `?level=&seed=` into the URL and can copy a share link.
- **Controls** — keyboard (arrows/WASD), click (adjacent cell to move, gate to toggle), touch (swipe + on-screen D-pad).
- **Accessibility** — visible focus states, `prefers-reduced-motion`, `prefers-contrast: more`, aria-live status region, aria-pressed flag buttons.

## Project layout

```
src/core/      Pure, dependency-free logic (maze, flags, game, levels)
src/main.ts    UI: SVG renderer, flag panel, HUD, controls
src/style.css  Styles (responsive, focus, reduced-motion, contrast)
test/          Vitest unit tests for core logic
```

## Turn the core into a plugin

The core is a pure ESM module with no DOM or app dependencies. It is exported from the package entry (`dist/core/index.js` + `.d.ts`).

```ts
// The package is private and not yet published to npm, so install it from a
// tarball (see below) or import the built files directly.
import {
  generateMaze, generateFlags, createGame,
  move, toggleFlag, reset, isAtGoal,
  LEVELS, getLevel, parseSeedFromUrl, buildShareUrl,
} from 'togglemaze'

const maze = generateMaze(12, 12, 'my-seed')
const flags = generateFlags(maze, 'my-seed', 5)
let state = createGame(maze, flags)
state = move(state, 'e')
state = toggleFlag(state, 'flag-1')
```

Options:

- **npm module** — the package is `private: true` and not yet published to the npm registry, so `npm install togglemaze` will not resolve from the public registry today. Instead, run `npm pack` in this repo and install the resulting tarball (e.g. `npm install ./togglemaze-0.1.0.tgz`); then import from `togglemaze` or `togglemaze/core`. Once published, the plain `npm install togglemaze` form will work.
- **Browser plugin / embedded widget** — load `dist/core/index.js` as an ES module in any page; it has no imports beyond Node/browser built-ins, so it works in a plain `<script type="module">` context.
- **Custom UI** — keep `src/core` untouched and render your own UI from `GameState` (`player`, `flagState`, `moves`, `won`).

Build the library with `npm run build:core` (emits `dist/core/`). `npm run build` runs the app build and the core build together.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm test` | Vitest unit tests |
| `npm run build` | tsc typecheck + Vite build + core emit |
| `npm run build:core` | Emit core library to `dist/core/` |
| `npm run preview` | Preview production build |
