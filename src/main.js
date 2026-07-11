import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig.js';
import { SaveManager } from './core/SaveManager.js';
import { gameEvents } from './core/EventBus.js';
import { AudioManager } from './core/AudioManager.js';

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
  const save = new SaveManager();
  const settings = save.get().settings;
  const audio = new AudioManager({ volume: settings.masterVolume, muted: settings.muted });
  game.registry.set('save', save);
  game.registry.set('events', gameEvents);
  game.registry.set('audio', audio);

  // Browsers block audio until a user gesture — unlock the context on the first
  // interaction, then stop listening.
  const unlockAudio = () => audio.resume();
  window.addEventListener('pointerdown', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });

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

  // Expose the game instance for debugging and end-to-end smoke tests. This is
  // a read-only handle to an already-public client-side game; it leaks no
  // secrets and mirrors what most browser games do.
  /** @type {any} */ (window).__game = game;
  if (import.meta.env?.DEV) {
    console.info('Cable Chaos dev build — game instance on window.__game');
  }

  return game;
}

bootstrap();
