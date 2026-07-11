# Coding Standards

## Language & modules

- ES2023, native ES modules, `type: module`.
- Named exports preferred; include the `.js` extension in relative imports.
- No frameworks beyond Phaser; no server-side code.

## Formatting & linting

- **Prettier** owns formatting (2-space indent, single quotes, trailing commas,
  100 col). Do not hand-format.
- **ESLint** (flat config) enforces `prefer-const`, `no-var`, `eqeqeq`,
  `no-unused-vars`, and warns on stray `console`.
- Both run in `lint-staged` on commit via Husky.

## Types

- The project is JS with **JSDoc types**; logic modules are checked by `tsc`.
- Public methods carry JSDoc with `@param`/`@returns`.
- Keep Phaser-namespace JSDoc out of the type-checked module set (see
  `tsconfig.json` include list).

## Architecture rules

1. **Separation of concerns** — logic in `systems`/`core`/`utils`, rendering in
   `scenes`/`entities`/`ui`.
2. **Config over code** — numeric tuning and content tables live in `config/`.
3. **Events over coupling** — cross-cutting communication goes through `EventBus`.
4. **No duplicated logic** — extract shared helpers (`utils`, `ui/Button`).
5. **Determinism** — anything random takes a seedable `Rng`.
6. **Pooling** — spawnables are recycled, never allocated per frame.

## Naming

- Classes `PascalCase`, functions/vars `camelCase`, constants `UPPER_SNAKE` or
  frozen enum objects.
- Private-ish members prefixed `_`.
- Event names are namespaced strings (`domain:action`) via the `Events` enum.

## Commits

- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`,
  `chore:`, `ci:`). Enforced by commitlint.
- Semantic Versioning for releases; changelog kept in `CHANGELOG.md`.

## Reviews

Every change should pass `npm run validate` and keep or improve coverage. PRs
use the template checklist.
