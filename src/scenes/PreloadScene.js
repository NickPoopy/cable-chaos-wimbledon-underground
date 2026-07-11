import Phaser from 'phaser';
import { SceneKeys, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { generateTextures } from '../core/TextureFactory.js';

/**
 * Shows a progress bar while generating procedural textures and (later) loading
 * any external assets. Because textures are generated in-process there is no
 * network wait, but the bar keeps the boot experience consistent and gives us a
 * hook for real asset loading if binary assets are ever added.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.PRELOAD });
  }

  preload() {
    this._drawProgressBar();
    // Register a synthetic loader step so the bar animates smoothly even with
    // no network assets, then generate textures on completion.
    this.load.on('complete', () => generateTextures(this));
  }

  _drawProgressBar() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const barWidth = 320;
    const barHeight = 14;

    this.add
      .text(cx, cy - 48, 'CABLE CHAOS', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        color: '#35e07f',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, cy - 20, 'Wimbledon Underground', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#9fe8c0',
      })
      .setOrigin(0.5);

    const frame = this.add.graphics();
    frame.lineStyle(2, 0x1c7a45, 1);
    frame.strokeRect(cx - barWidth / 2, cy, barWidth, barHeight);

    const bar = this.add.graphics();
    this.load.on('progress', (value) => {
      bar.clear();
      bar.fillStyle(0x35e07f, 1);
      bar.fillRect(cx - barWidth / 2 + 2, cy + 2, (barWidth - 4) * value, barHeight - 4);
    });
  }

  create() {
    // Ensure textures exist even if the loader had zero queued files.
    generateTextures(this);
    this.scene.start(SceneKeys.MENU);
  }
}
