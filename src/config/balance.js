/**
 * Configuration-driven gameplay balance.
 *
 * All tunable numbers live here so designers can iterate without touching
 * systems code. Values are plain data and safe to import in tests.
 */

import { CollectableType, ObstacleType, GameMode } from './constants.js';

export const BuggyConfig = Object.freeze({
  /** Forward acceleration in px/s². */
  acceleration: 620,
  /** Reverse acceleration in px/s². */
  reverseAcceleration: 320,
  /** Passive drag applied when no throttle input (px/s²). */
  drag: 480,
  /** Hard ceiling on forward speed (px/s). */
  maxSpeed: 460,
  /** Lateral steering speed at full lock (px/s). */
  steerSpeed: 360,
  /** Steering easing factor per second (higher = snappier). */
  steerLerp: 12,
  /** Starting and maximum health. */
  maxHealth: 3,
  /** Seconds of invulnerability after taking a hit. */
  crashInvulnerability: 1.2,
});

export const BoostConfig = Object.freeze({
  /** Multiplier applied to maxSpeed while boosting. */
  speedFactor: 1.6,
  /** Duration of a turbo power-up boost (seconds). */
  duration: 3.0,
  /** Manual boost meter capacity (seconds of boost). */
  meterCapacity: 2.5,
  /** Meter refill rate while collecting (units/sec). */
  meterRefill: 0.35,
});

export const ScoreConfig = Object.freeze({
  /** Base points per collectable type. */
  points: {
    [CollectableType.FIBRE]: 100,
    [CollectableType.BNC]: 250,
    [CollectableType.GENLOCK]: 150,
    [CollectableType.BATTERY]: 50,
    [CollectableType.TURBO]: 75,
  },
  /** Points awarded per second of distance survived. */
  distancePointsPerSecond: 10,
  /** Multiplier ceiling. */
  maxMultiplier: 8,
  /** Genlock pickup adds this to the current multiplier. */
  multiplierStep: 1,
  /** Seconds a multiplier persists before decaying one step. */
  multiplierDecaySeconds: 6,
});

export const PowerUpConfig = Object.freeze({
  [CollectableType.GENLOCK]: { kind: 'multiplier', amount: ScoreConfig.multiplierStep },
  [CollectableType.BATTERY]: { kind: 'heal', amount: 1 },
  [CollectableType.TURBO]: { kind: 'boost', duration: BoostConfig.duration },
});

export const ObstacleConfig = Object.freeze({
  /** Damage dealt on collision, by obstacle type. */
  damage: {
    [ObstacleType.CABLE_DRUM]: 1,
    [ObstacleType.EQUIPMENT_CASE]: 1,
    [ObstacleType.RACK_UNIT]: 1,
    [ObstacleType.PUDDLE]: 0, // puddles slow you rather than damage
  },
  /** Speed penalty factor applied on non-damaging hazards (0..1). */
  puddleSlowFactor: 0.55,
});

/**
 * Difficulty ramps as a function of elapsed time. Returned values feed the
 * level generator. Curve is intentionally gentle at first then steepens.
 *
 * @param {number} elapsedSeconds
 * @returns {{ scrollSpeed: number, obstacleDensity: number, collectableDensity: number }}
 */
export function difficultyAt(elapsedSeconds) {
  const t = Math.max(0, elapsedSeconds);
  // Smooth ramp that saturates so the game stays playable at high times.
  const ramp = 1 - Math.exp(-t / 45);
  return {
    scrollSpeed: 180 + 220 * ramp,
    obstacleDensity: 0.35 + 0.5 * ramp,
    collectableDensity: 0.6 - 0.2 * ramp,
  };
}

export const ModeConfig = Object.freeze({
  [GameMode.STORY]: { levelDurationSeconds: 60, hasTimeLimit: true, levels: 5 },
  [GameMode.ENDLESS]: { levelDurationSeconds: Infinity, hasTimeLimit: false, levels: 1 },
  [GameMode.DAILY]: { levelDurationSeconds: 90, hasTimeLimit: true, levels: 1 },
});
