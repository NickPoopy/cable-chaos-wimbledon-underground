# ADR-0002: Generate all textures procedurally

- **Status:** Accepted
- **Date:** 2026-07-11

## Context

The game needs sprites for the buggy, collectables, obstacles, and environment.
Sourcing binary art introduces licensing questions, bloats the repository, makes
diffs opaque, and adds an asset-optimisation pipeline.

## Decision

Generate every texture at runtime with Phaser's `Graphics` API in a single
`TextureFactory`, baking each into the `TextureManager` during preload.

## Consequences

- ✅ Repository stays fully static, tiny, and license-clean — no third-party art.
- ✅ Every visual is code — reviewable, diffable, and tweakable in one place.
- ✅ No image-optimisation build step required.
- ⚠️ Art direction is necessarily stylised/geometric rather than illustrated.
- ⚠️ Complex art would be tedious this way; if richer visuals are needed later we
  can add an optional asset-loading path (the preload scene already supports it).

## Alternatives considered

- **Bundled PNG/atlas** — richer art but adds assets, licensing, and an
  optimisation pipeline. Rejected for v1.
- **SVG imported as textures** — viable, but procedural Graphics keeps everything
  in one language and avoids an asset directory.
