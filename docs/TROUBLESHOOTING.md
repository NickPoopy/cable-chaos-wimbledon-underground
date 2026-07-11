# Troubleshooting

## The game shows a blank canvas

- Open the browser console. A WebGL context failure falls back to Canvas
  automatically (`Phaser.AUTO`); if both fail, update your GPU drivers/browser.
- Ensure JavaScript is enabled (a `<noscript>` message shows if not).

## `npm run dev` fails to start

- Confirm Node ≥ 20 (`node -v`).
- Delete `node_modules` and `package-lock.json`, then `npm install`.

## Blank page on GitHub Pages, works locally

- The base path is wrong. Pages serves from `/<repo-name>/`; the deploy workflow
  sets `BASE_PATH` automatically. If deploying manually, build with
  `BASE_PATH=/<repo-name>/ npm run build`.

## Progress didn't save

- `localStorage` may be disabled (private browsing / blocked cookies). The game
  degrades to an in-memory save for the session — this is expected, not a crash.

## Controls feel unresponsive on mobile

- Ensure the page has focus and isn't zoomed. The canvas uses `touch-action:
none`; a browser extension overriding gestures can interfere.

## Tests fail with an environment error

- Vitest uses `jsdom`; ensure dependencies installed cleanly. Run
  `npm run test -- --reporter=verbose` for detail.

## Typecheck reports "Cannot find namespace 'Phaser'"

- Only the logic modules are type-checked (see `tsconfig.json` include list).
  Phaser-binding files (`TextureFactory`, `InputController`, scenes, entities)
  are intentionally excluded. Don't add them to the include list without also
  providing Phaser type context.
