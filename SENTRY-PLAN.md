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
- [x] 2. Add src/core/maze.ts with seeded maze generation; add tests and run npm test
- [x] 3. Add src/core/flags.ts for flag-gated paths; add tests and run npm test
- [x] 4. Add src/core/game.ts state machine for move/toggle/win; add tests and run npm test
- [x] 5. Build src/main.ts grid renderer and flag panel; run npm run dev
- [x] 6. Wire keyboard, click, and touch controls; verify movement and toggling in browser
- [x] 7. Add levels and shareable seed URL; add tests and run npm test
- [x] 8. Add move counter, win overlay, and replay; add tests and run npm test
- [x] 9. Add responsive layout, focus states, and reduced-motion support; manual browser check
- [x] 10. Export core as a plugin-ready module with package exports; run npm run build
- [x] 11. Run full verification: npm test && npm run build
- [x] 12. Write README with how to run, test, and turn the core into a plugin
- [x] 13. Add an automated test asserting each level is solvable with flags ON (and blocked with flags OFF)
- [x] 14. Remove the invalid `aria-live` CSS rule in style.css and dedupe the double-drawn interior walls in renderMaze
- [x] 15. Move focus to the win overlay dialog and trap/restore focus when it appears
- [ ] 16. Fix README plugin-install claims (note package is private/unpublished) and add README/LICENSE to the npm pack files
