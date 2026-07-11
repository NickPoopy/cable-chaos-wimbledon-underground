# Testing Guide

## Philosophy

Because gameplay logic is decoupled from Phaser, the parts that decide the
outcome of a run — scoring, persistence, RNG, level generation, unlock rules —
are **pure and unit-tested**. Phaser presentation glue is verified through the
build, manual QA, and (roadmap) headless smoke tests.

## Stack

- **[Vitest](https://vitest.dev)** with the `jsdom` environment for unit/integration tests.
- **[Playwright](https://playwright.dev)** (Chromium) for end-to-end browser smoke tests.
- V8 coverage with thresholds enforced (see `vitest.config.js`).

## Running

```bash
npm test                # unit/integration tests once
npm run test:watch      # watch mode
npm run test:coverage   # coverage → coverage/index.html

npm run test:e2e:install  # one-time: download the Chromium browser
npm run test:e2e          # build, serve, and run the browser smoke tests
```

## End-to-end smoke tests

`jsdom` has no canvas/WebGL context, so unit tests cannot boot Phaser. The
Playwright suite (`e2e/`) closes that gap: it builds the production bundle,
serves it, and drives real Chromium to verify the game **boots, reaches the
menu, starts a run, and logs zero console/page errors**. This is what caught the
boot-time stack-overflow regression fixed in the Unreleased changelog. It runs
as a dedicated CI job on every push/PR.

## Coverage map

| Suite                    | Covers                                                                            |
| ------------------------ | --------------------------------------------------------------------------------- |
| `math.test.js`           | clamp, lerp, damp, mapRange, wrap, formatTime                                     |
| `rng.test.js`            | determinism, bounds, seedFromString                                               |
| `EventBus.test.js`       | pub/sub, once, unsubscribe, error isolation                                       |
| `SaveManager.test.js`    | defaults, persistence, corrupt-payload recovery, no-storage fallback, high scores |
| `ScoreSystem.test.js`    | points, multiplier cap/decay, distance scoring, events                            |
| `LevelGenerator.test.js` | determinism, row cadence, open-lane guarantee, bounds                             |
| `vehicles.test.js`       | unlock qualification rules                                                        |

## What each category maps to (from the brief)

- **Unit tests** — utils, core, systems (above).
- **Integration tests** — `ScoreSystem` + `EventBus` wired together; `SaveManager`
  round-trips through a storage stub.
- **Save/load tests** — `SaveManager.test.js`.
- **Collision/gameplay tests** — the deterministic `LevelGenerator` guarantees
  (open-lane, valid bounds) that keep collisions fair.
- **Input validation** — `SaveManager` sanitises scores; `ScoreSystem` rejects
  non-finite/negative awards; `clamp` guards ranges.
- **Regression tests** — determinism assertions lock spawn/RNG behaviour.

## Adding a test

Place `*.test.js` under `tests/`. Import directly from `src/`. Keep tests
deterministic — seed any RNG. Prefer asserting on observable behaviour
(emitted events, returned values) over internals.

## CI

`npm run validate` runs on every push/PR and blocks merges on failure.
Coverage thresholds are part of the test run.
