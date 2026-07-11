/**
 * Small, dependency-free math helpers used across systems.
 * Pure functions only — fully unit-testable.
 */

/**
 * Clamp `value` into the inclusive range [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  if (min > max) throw new RangeError('clamp: min must be <= max');
  return value < min ? min : value > max ? max : value;
}

/**
 * Linear interpolation between a and b by factor t (unclamped).
 * @param {number} a
 * @param {number} b
 * @param {number} t
 * @returns {number}
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Frame-rate independent exponential approach of `current` toward `target`.
 * @param {number} current
 * @param {number} target
 * @param {number} rate - easing rate (higher is faster)
 * @param {number} dt - delta time in seconds
 * @returns {number}
 */
export function damp(current, target, rate, dt) {
  return lerp(current, target, 1 - Math.exp(-rate * dt));
}

/**
 * Map `value` from [inMin, inMax] to [outMin, outMax].
 * @param {number} value
 * @param {number} inMin
 * @param {number} inMax
 * @param {number} outMin
 * @param {number} outMax
 * @returns {number}
 */
export function mapRange(value, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) return outMin;
  const t = (value - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

/**
 * Wrap a value into [0, max) (positive modulo).
 * @param {number} value
 * @param {number} max
 * @returns {number}
 */
export function wrap(value, max) {
  return ((value % max) + max) % max;
}

/**
 * Format seconds as M:SS for the HUD.
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
