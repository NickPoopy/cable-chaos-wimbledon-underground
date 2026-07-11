import Phaser from 'phaser';
import { SceneKeys } from '../config/constants.js';

/**
 * First scene. Performs cheap synchronous setup only, then hands off to the
 * preload scene which shows a progress bar while assets/textures generate.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.BOOT });
  }

  create() {
    // Keep the canvas responsive to window resizes.
    this.scale.on('resize', () => this.scale.refresh());
    this.scene.start(SceneKeys.PRELOAD);
  }
}
