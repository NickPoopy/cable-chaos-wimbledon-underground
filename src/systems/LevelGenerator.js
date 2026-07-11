import { Rng } from '../utils/rng.js';
import { difficultyAt } from '../config/balance.js';
import { CollectableType, ObstacleType } from '../config/constants.js';
import { clamp } from '../utils/math.js';

/**
 * @typedef {object} Spawn
 * @property {'obstacle'|'collectable'} kind
 * @property {string} type - specific archetype id
 * @property {number} lane - 0..laneCount-1
 */

const OBSTACLE_TYPES = Object.values(ObstacleType);
/** @type {Array<[string, number]>} */
const COLLECTABLE_WEIGHTS = [
  [CollectableType.FIBRE, 0.5],
  [CollectableType.BNC, 0.15],
  [CollectableType.GENLOCK, 0.12],
  [CollectableType.BATTERY, 0.1],
  [CollectableType.TURBO, 0.13],
];

/**
 * Deterministic, difficulty-aware spawn generator.
 *
 * The generator is decoupled from rendering: it emits {@link Spawn} descriptors
 * on a fixed spatial cadence ("rows"), and the scene decides how to realise
 * them. Seeding makes daily challenges reproducible and the generator testable.
 */
export class LevelGenerator {
  /**
   * @param {object} [opts]
   * @param {number} [opts.seed] - RNG seed
   * @param {number} [opts.laneCount] - number of lateral lanes
   * @param {number} [opts.rowSpacing] - world px between spawn rows
   */
  constructor({ seed = Date.now() >>> 0, laneCount = 5, rowSpacing = 220 } = {}) {
    this._rng = new Rng(seed);
    this.laneCount = laneCount;
    this.rowSpacing = rowSpacing;
    this._distanceSinceRow = 0;
    /** guarantees at least one gap so a row is never fully blocked */
    this._minOpenLanes = 2;
  }

  /**
   * Advance by `distance` world px at difficulty for `elapsedSeconds`.
   * Returns spawn descriptors for any rows crossed this step.
   * @param {number} distance
   * @param {number} elapsedSeconds
   * @returns {Spawn[]}
   */
  advance(distance, elapsedSeconds) {
    /** @type {Spawn[]} */
    const spawns = [];
    this._distanceSinceRow += distance;
    while (this._distanceSinceRow >= this.rowSpacing) {
      this._distanceSinceRow -= this.rowSpacing;
      spawns.push(...this._buildRow(elapsedSeconds));
    }
    return spawns;
  }

  /**
   * Build one row of spawns respecting density and the open-lane guarantee.
   * @param {number} elapsedSeconds
   * @returns {Spawn[]}
   */
  _buildRow(elapsedSeconds) {
    const diff = difficultyAt(elapsedSeconds);
    /** @type {Spawn[]} */
    const row = [];
    const maxBlocked = Math.max(0, this.laneCount - this._minOpenLanes);
    let blocked = 0;

    for (let lane = 0; lane < this.laneCount; lane++) {
      if (blocked < maxBlocked && this._rng.chance(diff.obstacleDensity / this.laneCount + 0.08)) {
        row.push({ kind: 'obstacle', type: this._rng.pick(OBSTACLE_TYPES), lane });
        blocked++;
      } else if (this._rng.chance(clamp(diff.collectableDensity / this.laneCount + 0.05, 0, 1))) {
        row.push({ kind: 'collectable', type: this._weightedCollectable(), lane });
      }
    }
    return row;
  }

  /** @returns {string} */
  _weightedCollectable() {
    const total = COLLECTABLE_WEIGHTS.reduce((s, [, w]) => s + w, 0);
    let roll = this._rng.range(0, total);
    for (const [type, w] of COLLECTABLE_WEIGHTS) {
      roll -= w;
      if (roll <= 0) return type;
    }
    return CollectableType.FIBRE;
  }

  /**
   * World x-coordinate for a lane centre, given the play area bounds.
   * @param {number} lane
   * @param {number} left
   * @param {number} right
   * @returns {number}
   */
  laneToX(lane, left, right) {
    const usable = right - left;
    const step = usable / this.laneCount;
    return left + step * (lane + 0.5);
  }
}
