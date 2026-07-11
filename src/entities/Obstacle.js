import Phaser from 'phaser';
import { TextureKeys } from '../core/TextureFactory.js';
import { ObstacleType } from '../config/constants.js';

/**
 * A tunnel hazard that scrolls toward the player. Pooled like {@link Collectable}.
 *
 * Puddles are "soft" hazards (no damage, just a speed penalty) and are flagged
 * so the collision handler can branch without re-reading config.
 */
export class Obstacle extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {string} type
   */
  constructor(scene, x, y, type) {
    super(scene, x, y, TextureKeys.obstacle(type));
    this.obstacleType = type;
    this.isSoft = type === ObstacleType.PUDDLE;
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {string} type
   */
  spawn(x, y, type) {
    this.obstacleType = type;
    this.isSoft = type === ObstacleType.PUDDLE;
    this.setTexture(TextureKeys.obstacle(type));
    this.enableBody(true, x, y, true, true);
    this.setDepth(this.isSoft ? 5 : 12);
    if (this.body) this.body.setSize(this.width * 0.8, this.height * 0.8, true);
    return this;
  }

  /** @param {number} scrollSpeed px/s downward */
  tick(scrollSpeed) {
    if (this.body) this.setVelocityY(scrollSpeed);
  }

  deactivate() {
    this.disableBody(true, true);
  }
}
