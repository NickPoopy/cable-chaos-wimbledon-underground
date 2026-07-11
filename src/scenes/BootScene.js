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
    // The Scale Manager (FIT + CENTER_BOTH, configured in gameConfig) already
    // rescales the canvas on window/orientation changes — no manual resize
    // handler is needed here. (Calling scale.refresh() from a 'resize' listener
    // re-emits 'resize' and recurses into a stack overflow.)
    this.scene.start(SceneKeys.PRELOAD);
  }
}
