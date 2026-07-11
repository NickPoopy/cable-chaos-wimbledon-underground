/**
 * Deterministic, seedable pseudo-random number generator.
 *
 * Uses the mulberry32 algorithm — fast, small, and good enough for gameplay.
 * A seedable RNG lets us build reproducible daily challenges and makes the
 * level generator testable.
 */
export class Rng {
  /** @param {number} seed - any 32-bit integer */
  constructor(seed = Date.now() >>> 0) {
    this._state = seed >>> 0;
  }

  /**
   * Derive a stable 32-bit seed from an arbitrary string (e.g. a date).
   * @param {string} str
   * @returns {number}
   */
  static seedFromString(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }

  /**
   * Next float in [0, 1).
   * @returns {number}
   */
  next() {
    this._state = (this._state + 0x6d2b79f5) >>> 0;
    let t = this._state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Next float in [min, max).
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  range(min, max) {
    return min + this.next() * (max - min);
  }

  /**
   * Next integer in [min, max] inclusive.
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  /**
   * Pick a random element from an array.
   * @template T
   * @param {readonly T[]} arr
   * @returns {T}
   */
  pick(arr) {
    if (arr.length === 0) throw new Error('Rng.pick: empty array');
    return arr[this.int(0, arr.length - 1)];
  }

  /**
   * Return true with probability p.
   * @param {number} p - in [0, 1]
   * @returns {boolean}
   */
  chance(p) {
    return this.next() < p;
  }
}
