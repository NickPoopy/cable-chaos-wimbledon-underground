# Developer Guide

## Prerequisites

- Node.js ≥ 20
- npm ≥ 10

## Setup

```bash
npm install
npm run dev      # http://localhost:5173 with hot reload
```

## Everyday commands

| Command                           | What it does                            |
| --------------------------------- | --------------------------------------- |
| `npm run dev`                     | Dev server with HMR                     |
| `npm run build`                   | Production build to `dist/`             |
| `npm run preview`                 | Serve the production build locally      |
| `npm test`                        | Run all tests once                      |
| `npm run test:watch`              | Watch mode                              |
| `npm run test:coverage`           | Coverage report to `coverage/`          |
| `npm run lint` / `lint:fix`       | ESLint                                  |
| `npm run format` / `format:check` | Prettier                                |
| `npm run typecheck`               | `tsc --noEmit` over typed logic modules |
| `npm run validate`                | The full local CI gate                  |

## Project layout

See [ARCHITECTURE.md](ARCHITECTURE.md). The golden rule: **new gameplay logic
should be added as a framework-agnostic system or config value where possible,
so it can be unit-tested without a browser.**

## How-to recipes

### Add a collectable

1. Add the id to `CollectableType` in `config/constants.js`.
2. Give it points in `ScoreConfig.points` and (optionally) a `PowerUpConfig` entry.
3. Draw it in `TextureFactory.generateCollectable`.
4. Add a spawn weight in `LevelGenerator.COLLECTABLE_WEIGHTS`.
5. Handle any new power-up `kind` in `GameScene._onCollect`.

### Add an obstacle

1. Add the id to `ObstacleType`.
2. Set damage in `ObstacleConfig.damage`.
3. Draw it in `TextureFactory.generateObstacle`.
4. It is picked up automatically by the generator's obstacle pool.

### Add a vehicle

Add an entry to `Vehicles` in `config/vehicles.js` with `stats` and an `unlock`
rule. The garage UI and unlock logic read from that array — nothing else to wire.

### Tune the game

Edit `config/balance.js`. No systems code changes needed for numeric tuning.

## Conventions

- ES modules, named exports, `.js` extension in imports.
- JSDoc on all public methods; logic modules are type-checked.
- Emit semantic events rather than reaching across scenes.
- Prefer config data over branching in code.
- See [CODING_STANDARDS.md](CODING_STANDARDS.md).

## Debugging

- In dev builds the Phaser game is exposed at `window.__game`.
- Toggle Arcade Physics debug in `config/gameConfig.js` (`physics.arcade.debug`).
