# Roadmap

Milestones follow the plan → design → implement → test → optimise → document →
commit → review loop. Status reflects the current repository.

## ✅ Milestone 1 — Playable vertical slice (current)

- [x] Project scaffold (Vite, ESLint, Prettier, Vitest, TS config)
- [x] Core services: EventBus, SaveManager, procedural TextureFactory
- [x] Systems: ScoreSystem, LevelGenerator, InputController
- [x] Entities: Buggy, Collectable, Obstacle with pooling
- [x] Scenes: Boot → Preload → Menu → Game + HUD → GameOver
- [x] Three modes: Story, Endless, Daily (seeded)
- [x] Collectables, hazards, power-ups, boost, multiplier
- [x] Local save, high scores, unlockable vehicles
- [x] Unit/integration test suite (62 tests) + coverage gate
- [x] Docs set + GitHub automation (CI, deploy, templates)

## 🔜 Milestone 2 — Feel & audio

- [ ] Procedural/synth SFX (pickup, crash, boost, tunnel drone) + mute setting
- [ ] Settings scene (volume, reduced motion, reset save)
- [ ] Screen-shake / damage feedback polish, boost trail tuning
- [ ] Hidden shortcut lanes (risk/reward branches)
- [ ] Headless Phaser smoke test in CI

## 🔭 Milestone 3 — Content & depth

- [ ] Story-mode level scripts with themed tunnels and boss "outage" events
- [ ] Daily challenge leaderboard (local, seed-verified)
- [ ] More vehicles + cosmetic tints
- [ ] Achievements

## 🧪 Milestone 4 — Production hardening

- [ ] Playwright browser/compat smoke matrix
- [ ] Bundle analysis budget + Phaser tree-shaking / custom build
- [ ] Lighthouse performance & a11y CI checks
- [ ] PWA / offline support

## Technical debt register

| Item                                | Impact          | Plan                                         |
| ----------------------------------- | --------------- | -------------------------------------------- |
| Phaser bundle ~1.5 MB (340 KB gzip) | Load time       | Custom Phaser build / lazy engine chunk (M4) |
| InputController not unit-tested     | Coverage        | Extract pure intent-merge fn + test (M2)     |
| No end-to-end scene smoke test      | Regression risk | Headless boot test (M2)                      |
| Pause UX is minimal                 | Polish          | Dedicated pause overlay scene (M2)           |
