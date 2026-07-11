# Contributing to Cable Chaos

Thanks for your interest! This project aims to be a showcase of clean,
well-tested HTML5 game engineering, so contributions are held to that bar.

## Getting started

```bash
git clone https://github.com/NickPoopy/cable-chaos-wimbledon-underground.git
cd cable-chaos-wimbledon-underground
npm install
npm run dev
```

## Workflow

1. **Open/claim an issue** describing the change.
2. **Branch** from `main`: `feat/short-description` or `fix/short-description`.
3. **Code** following [Coding Standards](docs/CODING_STANDARDS.md).
4. **Test** — add or update tests; keep coverage green.
5. **Validate** locally: `npm run validate`.
6. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/)
   (enforced by commitlint). Husky runs lint-staged on commit.
7. **Open a PR** using the template. CI must pass before review.

## Commit examples

```
feat(gameplay): add hidden shortcut lanes
fix(save): recover gracefully from quota-exceeded writes
docs(readme): document gamepad controls
test(score): cover multiplier decay edge cases
```

## Design principles

- Prefer **config over code** and **events over coupling**.
- Keep new gameplay logic **framework-agnostic and unit-tested** where possible.
- No new binary assets — extend the procedural `TextureFactory`.

## Reporting bugs / requesting features

Use the issue templates. Include browser, OS, repro steps, and expected vs actual
behaviour for bugs.

## Code of Conduct

By participating you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).
