# Changelog

All notable changes to this project are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-05

First public-quality release.

### Added
- Seeded deterministic maze generation (mulberry32 PRNG)
- Feature-flag toggles gating corridors, doors, and shortcuts
- Game state machine: move / toggleFlag / toggleGateAt / reset / isAtGoal
- Easy / Medium / Hard levels with shareable `?level=&seed=` URLs
- Keyboard (arrows/WASD), click, and touch (swipe + D-pad) controls
- Move counter, level select, win overlay with focus trap and replay
- Accessibility: visible focus states, `prefers-reduced-motion`, `prefers-contrast: more`, aria-live status, aria-pressed flag buttons
- Pure, dependency-free core (`src/core/`) exported as a plugin-ready ESM module
- Vitest unit tests for generation, flags, game state, levels, and solvability
