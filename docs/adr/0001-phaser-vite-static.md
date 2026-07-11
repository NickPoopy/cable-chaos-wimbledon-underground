# ADR-0001: Phaser 3 + Vite, shipped as a static site

- **Status:** Accepted
- **Date:** 2026-07-11

## Context

We need a commercial-quality HTML5 arcade racer that runs in any modern browser
with no installation and can be hosted on GitHub Pages. The brief explicitly
rules out React, Next.js, Electron, and any server-side rendering.

## Decision

- **Rendering/game engine:** Phaser 3 (Canvas/WebGL) — mature, batteries-included
  (scenes, arcade physics, input, tweens, particles), well-documented.
- **Build tooling:** Vite — fast HMR dev server, ES-module-native, simple static
  production builds, first-class GitHub Pages base-path support.
- **Language:** ES2023 JavaScript with JSDoc types checked by `tsc` — avoids a
  compile step for game code while still catching type errors in core logic.
- **Output:** a fully static bundle; no backend, no SSR.

## Consequences

- ✅ Zero-install play; trivial static hosting; broad browser support.
- ✅ Rich engine features accelerate delivery of a polished slice.
- ⚠️ Phaser is a large dependency (~1.5 MB / ~340 KB gzip). Mitigated by
  splitting the engine into its own cacheable chunk; a custom/tree-shaken Phaser
  build is on the roadmap.
- ⚠️ Type checking is JSDoc-based and scoped to logic modules, not exhaustive.
