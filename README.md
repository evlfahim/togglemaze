# ToggleMaze

A browser maze where feature flags are the core mechanic: flipping flags opens, closes, or reroutes paths to reach the flag.

> **Status:** early (v0.1.0). The core logic is pure, tested, and plugin-ready; the UI is a reference implementation.

## Screenshots

No screenshots yet — the app is a browser game, so run `npm run dev` and open the printed URL. (Drop images into `docs/screenshots/` and reference them here as Markdown images, e.g. `![Gameplay](docs/screenshots/gameplay.png)`.)

## Why ToggleMaze is better

| | ToggleMaze | jlam17/ctfFinal | arun-x/maze-game |
| --- | --- | --- | --- |
| Maze type | Browser, seeded deterministic | Generic random maze | Console/C simulation |
| Flag-driven mechanic | **Core** — flags gate corridors/doors/shortcuts | None | None |
| Controls | Keyboard, click, touch | — | Console input |
| Levels / shareable URLs | Easy/Medium/Hard + `?level=&seed=` share links | No | No |
| Accessibility | Focus states, reduced-motion, contrast, aria-live | — | — |
| Plugin-ready core | Pure ESM module, no DOM deps | — | — |

The differentiator: the flags are not a cosmetic layer — they change the maze's topology, so the puzzle is *which flags to flip*, not just *where to walk*.

## Features

- Seeded deterministic maze generation (mulberry32 PRNG)
- Feature-flag toggles gating corridors, doors, and shortcuts
- Keyboard (arrows/WASD), click, and touch (swipe + D-pad) controls
- Move counter, Easy/Medium/Hard level select, win overlay with replay
- Shareable seed/URL (`?level=&seed=`) and replay
- Accessible: visible focus states, `prefers-reduced-motion`, `prefers-contrast: more`, aria-live status, aria-pressed flag buttons
- Pure, dependency-free core (`src/core/`) separated from the UI
- Unit tests for generation, flags, game state, levels, and solvability

## Install and run

```bash
npm install
npm run dev      # dev server (Vite)
```

Open the printed local URL. Use arrow keys / WASD, click adjacent cells, or swipe to move; click gates or the flag panel to toggle flags. Reach the goal to win.

## Tests

```bash
npm test         # Vitest unit tests (39 tests across 5 files)
npm run build    # typecheck + production build + core library emit
```

## Project layout

```
src/core/      Pure, dependency-free logic (maze, flags, game, levels)
src/main.ts    UI: SVG renderer, flag panel, HUD, controls
src/style.css  Styles (responsive, focus, reduced-motion, contrast)
test/          Vitest unit tests for core logic
```

## Becoming a plugin

The core is a pure ESM module with no DOM or app dependencies, exported from the package entry (`dist/core/index.js` + `.d.ts`).

```ts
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

## License

MIT — see [LICENSE](LICENSE).
