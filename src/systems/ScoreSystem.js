import { ScoreConfig } from '../config/balance.js';
import { Events } from '../config/constants.js';
import { clamp } from '../utils/math.js';

/**
 * Owns score, multiplier, and distance accounting for a run.
 *
 * Framework-agnostic: it takes an {@link EventBus} and a config object, so it
 * can be driven and asserted on in unit tests without any Phaser scene.
 */
export class ScoreSystem {
  /**
   * @param {import('../core/EventBus.js').EventBus} events
   * @param {typeof ScoreConfig} [config]
   */
  constructor(events, config = ScoreConfig) {
    this._events = events;
    this._config = config;
    /** @type {number} */
    this._score = 0;
    /** @type {number} */
    this._multiplier = 1;
    /** @type {number} */
    this._distanceCarry = 0;
    /** @type {number} seconds remaining before the multiplier decays one step */
    this._decayTimer = 0;
    this.reset();
  }

  reset() {
    this._score = 0;
    this._multiplier = 1;
    this._distanceCarry = 0;
    this._decayTimer = 0;
    this._emitScore();
    this._emitMultiplier();
  }

  /** @returns {number} */
  get score() {
    return Math.floor(this._score);
  }

  /** @returns {number} */
  get multiplier() {
    return this._multiplier;
  }

  /**
   * Award points for collecting an item of the given type.
   * @param {string} collectableType
   * @returns {number} points added (after multiplier)
   */
  awardCollectable(collectableType) {
    const base = this._config.points[collectableType] ?? 0;
    return this.addPoints(base);
  }

  /**
   * Add raw base points, scaled by the current multiplier.
   * @param {number} basePoints
   * @returns {number} points actually added
   */
  addPoints(basePoints) {
    if (!Number.isFinite(basePoints) || basePoints <= 0) return 0;
    const gained = basePoints * this._multiplier;
    this._score += gained;
    this._emitScore();
    return gained;
  }

  /**
   * Increase the multiplier by `step` (default from config), capped, and
   * refresh its decay timer.
   * @param {number} [step]
   */
  bumpMultiplier(step = this._config.multiplierStep) {
    const next = clamp(this._multiplier + step, 1, this._config.maxMultiplier);
    this._decayTimer = this._config.multiplierDecaySeconds;
    if (next !== this._multiplier) {
      this._multiplier = next;
      this._emitMultiplier();
    }
  }

  /**
   * Advance time: accrue distance points and decay the multiplier.
   * @param {number} dt - delta seconds
   * @param {number} [speedFactor] - 0..1+ scale of distance scoring by speed
   */
  update(dt, speedFactor = 1) {
    if (dt <= 0) return;

    // Distance points accrue continuously; carry fractional points forward.
    this._distanceCarry += this._config.distancePointsPerSecond * dt * speedFactor;
    if (this._distanceCarry >= 1) {
      const whole = Math.floor(this._distanceCarry);
      this._distanceCarry -= whole;
      this._score += whole * this._multiplier;
      this._emitScore();
    }

    // Multiplier decay.
    if (this._multiplier > 1) {
      this._decayTimer -= dt;
      if (this._decayTimer <= 0) {
        this._multiplier = Math.max(1, this._multiplier - 1);
        this._decayTimer = this._config.multiplierDecaySeconds;
        this._emitMultiplier();
      }
    }
  }

  _emitScore() {
    this._events?.emit(Events.SCORE_CHANGED, this.score);
  }

  _emitMultiplier() {
    this._events?.emit(Events.MULTIPLIER_CHANGED, this._multiplier);
  }
}
