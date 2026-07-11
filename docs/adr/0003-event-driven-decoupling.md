# ADR-0003: Event-driven decoupling and config-driven gameplay

- **Status:** Accepted
- **Date:** 2026-07-11

## Context

Gameplay, HUD, audio, and persistence must interact without becoming a tangle of
direct references between scenes and systems. We also want designers to tune the
game without editing systems code, and we want the outcome-deciding logic to be
unit-testable without a browser.

## Decision

1. **Shared `EventBus`** in the Phaser registry. Gameplay emits semantic events
   (`score:changed`, `health:changed`, `powerup:activated`, …). Presentation
   (HUD) subscribes; it never reads gameplay state directly.
2. **Config-driven balance.** All tunables live in `config/balance.js` and content
   tables in `config/*` — plain data, no Phaser imports, importable in tests.
3. **Framework-agnostic systems.** `ScoreSystem`, `LevelGenerator`, `SaveManager`,
   `EventBus`, and `utils` have no Phaser dependency and are fully unit-tested.

## Consequences

- ✅ Systems are testable in `jsdom` with no rendering context.
- ✅ HUD and gameplay evolve independently; adding a listener is non-invasive.
- ✅ Designers tune numbers in one file; content is data, not code.
- ⚠️ Event flows are implicit — mitigated by centralising names in the `Events`
  enum and documenting the frame data-flow in `ARCHITECTURE.md`.
