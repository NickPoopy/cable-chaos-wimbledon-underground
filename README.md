# Cable Chaos: Wimbledon Underground

> Race engineering buggies through the broadcast cable tunnels beneath Wimbledon and reconnect the television network before play begins.

A commercial-quality **HTML5 arcade racer** built with **Phaser 3**, **Vite**, and vanilla ES2023 JavaScript. It runs in any modern browser with no installation and deploys as a fully static site to GitHub Pages.

[![CI](https://github.com/NickPoopy/cable-chaos-wimbledon-underground/actions/workflows/ci.yml/badge.svg)](https://github.com/NickPoopy/cable-chaos-wimbledon-underground/actions/workflows/ci.yml)
[![Deploy](https://github.com/NickPoopy/cable-chaos-wimbledon-underground/actions/workflows/deploy.yml/badge.svg)](https://github.com/NickPoopy/cable-chaos-wimbledon-underground/actions/workflows/deploy.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

### ▶️ [Play it now](https://nickpoopy.github.io/cable-chaos-wimbledon-underground/)

---

## 🎮 Play

- **Story Mode** — reconnect the network across five increasingly hostile tunnels.
- **Endless Run** — survive as long as you can as difficulty ramps forever.
- **Daily Challenge** — one seeded run per day; everyone gets the same tunnel.

### Controls

| Action          | Keyboard  | Touch             | Gamepad    |
| --------------- | --------- | ----------------- | ---------- |
| Steer           | ← → / A D | Drag left/right   | Left stick |
| Throttle        | ↑ W       | Touch top ¾       | R2         |
| Brake / reverse | ↓ S       | Touch bottom band | L2         |
| Boost           | Space     | Touch right edge  | A          |
| Pause           | Esc / P   | —                 | Start      |

Collect **fibre patches** and **BNC connectors** for points, grab a **genlock signal** to raise your score multiplier, **spare batteries** to repair, and **turbo capacitors** for a speed boost. Dodge cable drums, equipment cases and rack units — splash through puddles and you'll just lose speed.

---

## 🚀 Quick start

```bash
npm install        # install dependencies
npm run dev        # start the dev server at http://localhost:5173
npm run build      # production build to dist/
npm run preview    # preview the production build
```

### Quality gates

```bash
npm test              # unit/integration test suite (Vitest)
npm run lint          # ESLint
npm run format        # Prettier (write)
npm run typecheck     # tsc --noEmit against the typed logic modules
npm run validate      # lint + format check + typecheck + tests (the CI gate)

npm run test:e2e:install  # one-time: download Chromium for Playwright
npm run test:e2e          # end-to-end browser smoke tests (real Chromium)
```

---

## 🏗️ Architecture at a glance

The game separates **framework-agnostic logic** (fully unit-tested) from **Phaser presentation glue**.

```
src/
├── main.js              # entry point; boots Phaser, wires shared services
├── config/              # data-only: constants, balance, vehicles, Phaser config
├── core/                # EventBus, SaveManager, procedural TextureFactory
├── systems/             # ScoreSystem, LevelGenerator, InputController
├── entities/            # Buggy, Collectable, Obstacle (Phaser sprites)
├── scenes/              # Boot → Preload → Menu → Game (+ HUD) → GameOver
└── ui/                  # reusable UI widgets (Button)
```

- **Config-driven gameplay** — every tunable lives in `src/config/balance.js`.
- **Event-driven presentation** — gameplay emits on a shared `EventBus`; the HUD only listens.
- **Deterministic RNG** — a seedable generator powers reproducible daily challenges and testable level generation.
- **Zero binary assets** — all sprites are generated procedurally at runtime, so the repo stays static, license-clean and diff-friendly.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full picture and [`docs/adr/`](docs/adr/) for the decision records.

---

## 📚 Documentation

| Doc                                           | Purpose                                |
| --------------------------------------------- | -------------------------------------- |
| [Game Design Document](docs/GAME_DESIGN.md)   | Vision, mechanics, progression, tuning |
| [Architecture Overview](docs/ARCHITECTURE.md) | Modules, data flow, scene lifecycle    |
| [Developer Guide](docs/DEVELOPER_GUIDE.md)    | Setup, conventions, how to add content |
| [Testing Guide](docs/TESTING.md)              | Test strategy, running, coverage       |
| [Deployment Guide](docs/DEPLOYMENT.md)        | GitHub Pages pipeline                  |
| [Coding Standards](docs/CODING_STANDARDS.md)  | Style and review rules                 |
| [Roadmap](docs/ROADMAP.md)                    | Milestones and backlog                 |
| [Changelog](CHANGELOG.md)                     | Release history                        |
| [Contributing](CONTRIBUTING.md)               | How to contribute                      |
| [Security Policy](SECURITY.md)                | Reporting vulnerabilities              |

---

## 📦 Tech stack

HTML5 · CSS3 · JavaScript (ES2023) · [Phaser 3](https://phaser.io) · Canvas/WebGL · [Vite](https://vitejs.dev) · [Vitest](https://vitest.dev) · ESLint · Prettier · GitHub Actions · GitHub Pages.

## 📝 License

[MIT](LICENSE) © Cable Chaos Studio. Not affiliated with, or endorsed by, the Wimbledon Championships or any broadcaster — the broadcast-engineering references are affectionate industry in-jokes.
