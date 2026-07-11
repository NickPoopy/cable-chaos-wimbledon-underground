# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Procedural audio** (`AudioManager`): Web Audio synthesised SFX for pickups,
  bonuses, power-ups, boost, crashes, and UI — no audio files shipped. Master
  volume/mute honoured and unlocked on first user gesture.
- **Settings scene**: master volume, mute, reduced-motion toggle, and a
  two-step "reset all progress" — all persisted via the SaveManager.
- **Reduced-motion** support: suppresses camera shake/flash during play.
- Extra crash feedback (camera flash) gated behind reduced-motion.
- **End-to-end browser smoke tests** (Playwright + Chromium) that boot the real
  production bundle, reach the menu, start a run, and assert zero console
  errors — wired into CI as a dedicated job.

### Fixed

- Boot no longer stack-overflows: removed a `scale.refresh()` call inside the
  Scale Manager `resize` handler that recursed infinitely (caught by the new
  e2e smoke test).

### Planned

- Story-mode level scripts, hidden shortcut lanes, daily leaderboard.

## [0.1.0] — 2026-07-11

Initial playable vertical slice.

### Added

- Core arcade gameplay: five-lane, downward-scrolling tunnel run.
- Three modes: Story (timed levels), Endless, and seeded Daily Challenge.
- Collectables (fibre, BNC, genlock, battery, turbo) and hazards (cable drum,
  equipment case, rack unit, puddle).
- Power-ups: score multiplier, repair, and speed boost.
- Score system with multiplier and decay; distance scoring.
- Deterministic, difficulty-aware level generator with an open-lane guarantee.
- Unified keyboard, touch, and gamepad input.
- Local save with high scores, run counts, daily bests, and unlockable vehicles
  (Scout, Sprinter, Hauler, Phantom).
- Procedural texture generation — zero binary assets.
- Event-driven HUD (score, multiplier, health, timer).
- Full tooling: Vite build, ESLint, Prettier, Vitest (62 tests) with coverage,
  TypeScript-checked logic modules.
- GitHub automation: CI, Pages deploy, Dependabot, issue/PR templates, Husky +
  lint-staged + commitlint.
- Documentation: README, GDD, architecture, developer/testing/deployment guides,
  coding standards, roadmap, and ADRs.

[Unreleased]: https://github.com/NickPoopy/cable-chaos-wimbledon-underground/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/NickPoopy/cable-chaos-wimbledon-underground/releases/tag/v0.1.0
