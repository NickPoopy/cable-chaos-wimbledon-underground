import Phaser from 'phaser';
import { TextureKeys } from '../core/TextureFactory.js';

/**
 * A pickup that scrolls down the tunnel toward the player.
 *
 * Instances are pooled by the {@link GameScene} to avoid per-frame allocation.
 * `spawn` (re)initialises a recycled sprite; `deactivate` returns it to the pool.
 */
export class Collectable extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {string} type
   */
  constructor(scene, x, y, type) {
    super(scene, x, y, TextureKeys.collectable(type));
    this.collectableType = type;
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {string} type
   */
  spawn(x, y, type) {
    this.collectableType = type;
    this.setTexture(TextureKeys.collectable(type));
    this.enableBody(true, x, y, true, true);
    this.setDepth(10);
    // Gentle bob animation for visual life.
    this.scene.tweens.add({
      targets: this,
      scale: { from: 0.85, to: 1.1 },
      yoyo: true,
      repeat: -1,
      duration: 600,
      ease: 'Sine.inOut',
    });
    return this;
  }

  /** @param {number} scrollSpeed px/s downward */
  tick(scrollSpeed) {
    if (this.body) this.setVelocityY(scrollSpeed);
  }

  deactivate() {
    this.scene?.tweens.killTweensOf(this);
    this.setScale(1);
    this.disableBody(true, true);
  }
}
