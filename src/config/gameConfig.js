import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';
import { BootScene } from '../scenes/BootScene.js';
import { PreloadScene } from '../scenes/PreloadScene.js';
import { MenuScene } from '../scenes/MenuScene.js';
import { SettingsScene } from '../scenes/SettingsScene.js';
import { GameScene } from '../scenes/GameScene.js';
import { HudScene } from '../scenes/HudScene.js';
import { GameOverScene } from '../scenes/GameOverScene.js';

/**
 * Build the Phaser game configuration.
 * @param {HTMLElement} parent - DOM node to mount the canvas into
 * @returns {Phaser.Types.Core.GameConfig}
 */
export function createGameConfig(parent) {
  return {
    type: Phaser.AUTO, // WebGL with Canvas fallback
    parent,
    backgroundColor: '#0a0e14',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    pixelArt: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    input: {
      gamepad: true,
      activePointers: 3,
    },
    render: {
      antialias: true,
      powerPreference: 'high-performance',
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
    scene: [BootScene, PreloadScene, MenuScene, SettingsScene, GameScene, HudScene, GameOverScene],
  };
}
