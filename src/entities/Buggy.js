import Phaser from 'phaser';
import { BuggyConfig, BoostConfig } from '../config/balance.js';
import { TextureKeys } from '../core/TextureFactory.js';
import { getVehicle } from '../config/vehicles.js';
import { clamp, damp } from '../utils/math.js';

/**
 * The player's engineering buggy.
 *
 * Movement is a lightweight arcade model: throttle drives forward velocity with
 * drag, steering eases the lateral velocity toward the input, and a boost scales
 * the speed ceiling. Health and post-hit invulnerability are handled here so the
 * scene only has to report collisions.
 */
export class Buggy extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {string} [vehicleId]
   */
  constructor(scene, x, y, vehicleId = 'scout') {
    super(scene, x, y, TextureKeys.buggy);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.vehicle = getVehicle(vehicleId);
    this.setTint(this.vehicle.tint);
    this.setCollideWorldBounds(true);
    this.setDepth(20);
    if (this.body) this.body.setSize(this.width * 0.7, this.height * 0.8, true);

    this.health = BuggyConfig.maxHealth;
    this._invulnTimer = 0;
    this._boostTimer = 0;
    this._speed = 0; // current forward speed (px/s)
    this._laneVelocity = 0;
    /** Vertical rest position; the buggy springs back here so forward speed
     * scrolls the world rather than moving the buggy off-screen. */
    this._baselineY = y;
  }

  /** @returns {boolean} */
  get isInvulnerable() {
    return this._invulnTimer > 0;
  }

  /** @returns {boolean} */
  get isBoosting() {
    return this._boostTimer > 0;
  }

  /** @returns {number} 0..1 speed relative to (boosted) max */
  get speedRatio() {
    return this.maxSpeed <= 0 ? 0 : this._speed / this.maxSpeed;
  }

  /** @returns {number} */
  get maxSpeed() {
    const base = BuggyConfig.maxSpeed * this.vehicle.stats.speed;
    return this.isBoosting ? base * BoostConfig.speedFactor : base;
  }

  /** Grant a timed speed boost (seconds). */
  activateBoost(duration = BoostConfig.duration) {
    this._boostTimer = Math.max(this._boostTimer, duration);
  }

  /** Heal by `amount`, capped at max health. */
  heal(amount = 1) {
    this.health = clamp(this.health + amount, 0, BuggyConfig.maxHealth);
  }

  /**
   * Apply damage unless currently invulnerable.
   * @param {number} amount
   * @returns {boolean} true if damage was actually applied
   */
  damage(amount = 1) {
    if (this.isInvulnerable || amount <= 0) return false;
    this.health = clamp(this.health - amount, 0, BuggyConfig.maxHealth);
    this._invulnTimer = BuggyConfig.crashInvulnerability;
    return true;
  }

  /**
   * Advance the buggy for one frame.
   * @param {import('../systems/InputController.js').InputState} input
   * @param {number} dt - delta seconds
   * @param {number} slowFactor - 0..1 external speed penalty (e.g. puddles)
   */
  drive(input, dt, slowFactor = 1) {
    // Longitudinal: accelerate/brake with passive drag toward 0.
    const accel =
      input.throttle > 0
        ? BuggyConfig.acceleration * this.vehicle.stats.accel
        : input.throttle < 0
          ? -BuggyConfig.reverseAcceleration
          : 0;

    if (accel !== 0) {
      this._speed += accel * dt;
    } else {
      // Drag toward zero.
      const drop = BuggyConfig.drag * dt;
      this._speed =
        this._speed > 0 ? Math.max(0, this._speed - drop) : Math.min(0, this._speed + drop);
    }
    this._speed = clamp(this._speed, -BuggyConfig.maxSpeed * 0.4, this.maxSpeed) * slowFactor;

    // Lateral: ease lane velocity toward steer input.
    const targetLateral = input.steer * BuggyConfig.steerSpeed * this.vehicle.stats.handling;
    this._laneVelocity = damp(this._laneVelocity, targetLateral, BuggyConfig.steerLerp, dt);

    if (this.body) {
      // Lateral motion is direct. Forward speed is consumed by the scene to
      // scroll the world; the buggy itself only nudges up on throttle and
      // springs back to its baseline so it never drifts off-screen.
      this.setVelocityX(this._laneVelocity);
      const targetY = this._baselineY - clamp(input.throttle, 0, 1) * 70;
      this.setVelocityY((targetY - this.y) * 6);
    }

    // Cosmetic tilt into the turn.
    this.setRotation(clamp(this._laneVelocity / BuggyConfig.steerSpeed, -1, 1) * 0.18);

    // Timers.
    if (this._invulnTimer > 0) {
      this._invulnTimer -= dt;
      // Blink while invulnerable.
      this.setAlpha(Math.floor(this._invulnTimer * 12) % 2 === 0 ? 0.4 : 1);
      if (this._invulnTimer <= 0) this.setAlpha(1);
    }
    if (this._boostTimer > 0) this._boostTimer -= dt;
  }

  /** Forward speed in px/s, consumed by the scene to scroll the world. */
  get forwardSpeed() {
    return Math.max(0, this._speed);
  }
}
