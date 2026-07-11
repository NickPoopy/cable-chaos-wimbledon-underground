# Architecture Overview

Cable Chaos is deliberately structured so that **game logic is decoupled from the rendering engine**. Everything that can be tested without a browser lives in framework-agnostic modules; Phaser only appears in the presentation layer (scenes, entities, UI, texture generation).

## Layered structure

```
┌──────────────────────────────────────────────────────────┐
│  Presentation (Phaser)                                    │
│  scenes/ · entities/ · ui/ · core/TextureFactory          │
├──────────────────────────────────────────────────────────┤
│  Systems (framework-agnostic, unit-tested)                │
│  systems/ScoreSystem · systems/LevelGenerator             │
│  systems/InputController*                                  │
├──────────────────────────────────────────────────────────┤
│  Core services                                            │
│  core/EventBus · core/SaveManager                         │
├──────────────────────────────────────────────────────────┤
│  Config (pure data) + Utils (pure functions)              │
│  config/* · utils/math · utils/rng                        │
└──────────────────────────────────────────────────────────┘
```

`*` `InputController` reads Phaser input devices but keeps its intent-computation
logic self-contained; it is exercised through integration/manual QA.

## Module responsibilities

| Module                       | Responsibility                         | Depends on Phaser? |
| ---------------------------- | -------------------------------------- | ------------------ |
| `config/constants.js`        | Enums, keys, invariants                | No                 |
| `config/balance.js`          | All gameplay tuning + difficulty curve | No                 |
| `config/vehicles.js`         | Vehicle roster + unlock rules          | No                 |
| `config/gameConfig.js`       | Builds the Phaser game config          | Yes                |
| `utils/math.js`              | Clamp, lerp, damp, formatting          | No                 |
| `utils/rng.js`               | Seedable mulberry32 RNG                | No                 |
| `core/EventBus.js`           | Pub/sub decoupling                     | No                 |
| `core/SaveManager.js`        | localStorage persistence + migrations  | No                 |
| `core/TextureFactory.js`     | Procedural sprite generation           | Yes                |
| `systems/ScoreSystem.js`     | Score, multiplier, distance scoring    | No                 |
| `systems/LevelGenerator.js`  | Deterministic, difficulty-aware spawns | No                 |
| `systems/InputController.js` | Unifies keyboard/touch/gamepad         | Yes (thin)         |
| `entities/*`                 | Buggy, Collectable, Obstacle sprites   | Yes                |
| `scenes/*`                   | Scene lifecycle + orchestration        | Yes                |
| `ui/Button.js`               | Reusable interactive button            | Yes                |

## Data flow (a single gameplay frame)

```
GameScene.update(dt)
  ├─ InputController.update()      → normalised InputState
  ├─ Buggy.drive(input, dt)        → lateral velocity + forward speed
  ├─ difficultyAt(elapsed)         → scrollSpeed, densities
  ├─ scroll world + LevelGenerator.advance(distance) → Spawn[]
  ├─ pool.get()/spawn() / recycle()
  ├─ ScoreSystem.update(dt)        → emits SCORE_CHANGED
  └─ physics overlaps → ScoreSystem / Buggy.damage → emits events
                                        │
                          EventBus ─────┴──────► HudScene (listens, renders)
```

Gameplay **never calls the HUD directly**. It emits semantic events
(`score:changed`, `health:changed`, `powerup:activated`, …) on the shared
`EventBus` held in the Phaser registry. The HUD scene subscribes on `create`
and unsubscribes on `shutdown`.

## Scene lifecycle

```
BootScene ─► PreloadScene ─► MenuScene ─► GameScene ─┬─► GameOverScene ─► MenuScene
                               ▲                      │        │
                               └──────────────────────┘        │
                                        HudScene (launched in parallel with GameScene)
```

- **BootScene** — cheap synchronous setup, resize hook.
- **PreloadScene** — progress bar + `TextureFactory` runs (procedural, no network).
- **MenuScene** — mode select, garage, high scores; reconciles unlocks.
- **GameScene** — the simulation; owns systems, pools, collisions.
- **HudScene** — transparent overlay, event-driven.
- **GameOverScene** — summary, unlock reveal, replay.

## Object pooling

Obstacles and collectables are pooled via Phaser physics groups
(`maxSize` bounded). `spawn()` re-initialises a recycled sprite; `deactivate()`
returns it to the pool once it scrolls past the bottom. This keeps per-frame
allocation near zero for stable 60 fps.

## Shared services

`main.js` constructs a `SaveManager` and the global `EventBus` and stores them in
`game.registry`. Any scene reads them via `this.registry.get('save' | 'events')`,
avoiding singletons-by-import while keeping a single source of truth.

## Why procedural textures?

See [ADR-0002](adr/0002-procedural-textures.md). In short: zero binary assets
keeps the repository static, license-clean, tiny, and fully diffable, at the
cost of a more stylised (vector-ish) art direction.
