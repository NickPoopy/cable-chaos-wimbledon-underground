import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig.js';
import { SaveManager } from './core/SaveManager.js';
import { gameEvents } from './core/EventBus.js';

/**
 * Application entry point.
 *
 * Boots the Phaser game, wires shared singletons (save + event bus) into the
 * game registry so any scene can reach them, and hides the HTML loading
 * splash once the first scene is ready.
 */
function bootstrap() {
  const parent = document.getElementById('game-root');
  if (!parent) throw new Error('Missing #game-root mount node');

  const game = new Phaser.Game(createGameConfig(parent));

  // Shared services available to every scene via this.registry.get(...).
  game.registry.set('save', new SaveManager());
  game.registry.set('events', gameEvents);

  // Dismiss the HTML splash as soon as the boot scene starts rendering.
  game.events.once(Phaser.Core.Events.READY, () => {
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hidden');
  });

  // Pause audio/updates when the tab is hidden to save battery.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) game.sound?.pauseAll?.();
    else game.sound?.resumeAll?.();
  });

  // Expose for debugging in dev only.
  if (import.meta.env?.DEV) {
    console.info('Cable Chaos dev build — game instance on window.__game');
    /** @type {any} */ (window).__game = game;
  }

  return game;
}

bootstrap();
