# ToggleMaze

> A browser maze where feature flags are the core mechanic: flipping flags opens, closes, or reroutes paths to reach the flag.

Task: ToggleMaze: browser maze where feature flags toggle paths; better than generic mazes by making flags the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- jlam17/ctfFinal: generic random maze with no flag-driven puzzle logic
- arun-x/maze-game: console/C simulation with dice and points but no browser flag-as-mechanic loop

## Features
- Seeded deterministic maze generation
- Feature-flag toggles that gate corridors, doors, and shortcuts
- Keyboard, click, and touch controls
- Move counter, level select, and win overlay
- Shareable seed/URL and replay
- Accessible contrast, focus states, and reduced-motion support
- Pure core logic separated from UI for plugin reuse
- Unit tests for generation, flags, and game state

## Stack
TypeScript + Vite + Vitest, plain web UI, no paid services

## Becoming a plugin
Keep src/core pure and dependency-free; export maze/flag/game APIs from package entry so the same logic can be wrapped as a browser plugin, npm module, or embedded widget.

## Steps
- [x] 1. Scaffold Vite + TypeScript app and install Vitest; run npm install and npm test
- [ ] 2. Add src/core/maze.ts with seeded maze generation; add tests and run npm test
- [ ] 3. Add src/core/flags.ts for flag-gated paths; add tests and run npm test
- [ ] 4. Add src/core/game.ts state machine for move/toggle/win; add tests and run npm test
- [ ] 5. Build src/main.ts grid renderer and flag panel; run npm run dev
- [ ] 6. Wire keyboard, click, and touch controls; verify movement and toggling in browser
- [ ] 7. Add levels and shareable seed URL; add tests and run npm test
- [ ] 8. Add move counter, win overlay, and replay; add tests and run npm test
- [ ] 9. Add responsive layout, focus states, and reduced-motion support; manual browser check
- [ ] 10. Export core as a plugin-ready module with package exports; run npm run build
- [ ] 11. Run full verification: npm test && npm run build
- [ ] 12. Write README with how to run, test, and turn the core into a plugin
