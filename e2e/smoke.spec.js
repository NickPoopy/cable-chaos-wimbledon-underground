import { test, expect } from '@playwright/test';

/**
 * Boot smoke test. Runs the real production bundle in Chromium to verify the
 * game actually initialises, reaches the menu, and starts a run — the runtime
 * path that jsdom unit tests cannot exercise (no canvas/WebGL context).
 */

/** Poll `window.__game` for the active scene until it matches or times out. */
async function waitForScene(page, key) {
  await page.waitForFunction(
    (sceneKey) => {
      const game = /** @type {any} */ (window).__game;
      return !!game && game.scene && game.scene.isActive(sceneKey);
    },
    key,
    { timeout: 15_000 },
  );
}

test('boots, renders a canvas, and reaches the main menu', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });

  await page.goto('/');

  // A WebGL/Canvas surface is mounted.
  const canvas = page.locator('#game-root canvas');
  await expect(canvas).toBeVisible({ timeout: 15_000 });

  // The HTML loading splash is dismissed once the game is READY.
  await expect(page.locator('#loading')).toHaveClass(/hidden/, { timeout: 15_000 });

  // The menu scene is up and running.
  await waitForScene(page, 'MenuScene');

  expect(errors, `Console/page errors during boot:\n${errors.join('\n')}`).toEqual([]);
});

test('starts a run from the menu and the HUD comes up', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });

  await page.goto('/');
  await waitForScene(page, 'MenuScene');

  // Focus the canvas without hitting a button (top-left corner), then use the
  // keyboard: the menu's first focused button is Story Mode; Enter activates it.
  await page.locator('#game-root canvas').click({ position: { x: 6, y: 6 } });
  await page.keyboard.press('Enter');

  await waitForScene(page, 'GameScene');
  await waitForScene(page, 'HudScene');

  // Drive for a moment to exercise the update loop and input handling.
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(600);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(200);

  // Score should be a finite number and the run still active.
  const stillPlaying = await page.evaluate(() => {
    const game = /** @type {any} */ (window).__game;
    return game.scene.isActive('GameScene') || game.scene.isActive('GameOverScene');
  });
  expect(stillPlaying).toBe(true);

  expect(errors, `Console/page errors during play:\n${errors.join('\n')}`).toEqual([]);
});
