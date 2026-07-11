import { SAVE_KEY, SAVE_VERSION } from '../config/constants.js';

/**
 * @typedef {object} SaveData
 * @property {number} version - schema version
 * @property {number} highScore - best score across all runs
 * @property {Record<string, number>} highScoresByMode - best score per mode
 * @property {string[]} unlockedVehicles - unlocked vehicle ids
 * @property {string} selectedVehicle - currently equipped vehicle id
 * @property {number} totalRuns - lifetime completed runs
 * @property {Record<string, number>} dailyBest - best score keyed by day id
 * @property {object} settings
 * @property {boolean} settings.muted
 * @property {number} settings.masterVolume - 0..1
 * @property {boolean} settings.reducedMotion
 */

/** @returns {SaveData} */
function defaultSave() {
  return {
    version: SAVE_VERSION,
    highScore: 0,
    highScoresByMode: {},
    unlockedVehicles: ['scout'],
    selectedVehicle: 'scout',
    totalRuns: 0,
    dailyBest: {},
    settings: {
      muted: false,
      masterVolume: 0.8,
      reducedMotion: false,
    },
  };
}

/**
 * Persists player progress to localStorage with graceful degradation.
 *
 * The storage backend is injectable so the manager can be unit-tested against
 * an in-memory stub and so it survives environments where localStorage throws
 * (private browsing, disabled storage). All reads are defensive: corrupt or
 * partial blobs fall back to defaults rather than crashing the game.
 */
export class SaveManager {
  /**
   * @param {Storage | null} [storage] - defaults to window.localStorage if present
   */
  constructor(storage = SaveManager._resolveStorage()) {
    /** @type {Storage | null} */
    this._storage = storage;
    /** @type {SaveData} */
    this._data = this._read();
  }

  /** @returns {Storage | null} */
  static _resolveStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        // Probe: some browsers expose the object but throw on access.
        const probe = '__cc_probe__';
        localStorage.setItem(probe, '1');
        localStorage.removeItem(probe);
        return localStorage;
      }
    } catch {
      /* storage unavailable — fall through to null (in-memory only) */
    }
    return null;
  }

  /** @returns {SaveData} */
  _read() {
    const base = defaultSave();
    if (!this._storage) return base;
    try {
      const raw = this._storage.getItem(SAVE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return SaveManager._migrate(SaveManager._merge(base, parsed));
    } catch {
      // Corrupt payload — reset to a clean save rather than blocking play.
      return base;
    }
  }

  /**
   * Shallow-merge persisted values over defaults, preserving nested settings.
   * @param {SaveData} base
   * @param {any} incoming
   * @returns {SaveData}
   */
  static _merge(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return base;
    return {
      ...base,
      ...incoming,
      settings: { ...base.settings, ...(incoming.settings ?? {}) },
      highScoresByMode: { ...base.highScoresByMode, ...(incoming.highScoresByMode ?? {}) },
      dailyBest: { ...base.dailyBest, ...(incoming.dailyBest ?? {}) },
      unlockedVehicles: Array.isArray(incoming.unlockedVehicles)
        ? [...new Set([...base.unlockedVehicles, ...incoming.unlockedVehicles])]
        : base.unlockedVehicles,
    };
  }

  /**
   * Apply forward migrations for older schema versions.
   * @param {SaveData} data
   * @returns {SaveData}
   */
  static _migrate(data) {
    // Only v1 exists today; the hook is here for future schema bumps.
    data.version = SAVE_VERSION;
    return data;
  }

  /** @returns {SaveData} a defensive copy of the current save */
  get() {
    return structuredClone(this._data);
  }

  /**
   * Merge a partial update into the save and persist it.
   * @param {Partial<SaveData>} patch
   * @returns {SaveData}
   */
  update(patch) {
    this._data = SaveManager._merge(this._data, patch);
    this._write();
    return this.get();
  }

  /**
   * Record a completed run, updating high scores and counters atomically.
   * @param {{ mode: string, score: number, dayId?: string }} run
   * @returns {{ isHighScore: boolean, data: SaveData }}
   */
  recordRun({ mode, score, dayId }) {
    const safeScore = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
    const prevModeBest = this._data.highScoresByMode[mode] ?? 0;
    const isHighScore = safeScore > this._data.highScore;

    this._data.totalRuns += 1;
    this._data.highScore = Math.max(this._data.highScore, safeScore);
    this._data.highScoresByMode[mode] = Math.max(prevModeBest, safeScore);
    if (dayId) {
      this._data.dailyBest[dayId] = Math.max(this._data.dailyBest[dayId] ?? 0, safeScore);
    }
    this._write();
    return { isHighScore, data: this.get() };
  }

  /**
   * Unlock a vehicle id. Idempotent.
   * @param {string} vehicleId
   */
  unlockVehicle(vehicleId) {
    if (!this._data.unlockedVehicles.includes(vehicleId)) {
      this._data.unlockedVehicles.push(vehicleId);
      this._write();
    }
  }

  /** Persist current data. Silently no-ops if storage is unavailable. */
  _write() {
    if (!this._storage) return;
    try {
      this._storage.setItem(SAVE_KEY, JSON.stringify(this._data));
    } catch {
      /* quota exceeded or storage disabled — keep in-memory copy */
    }
  }

  /** Wipe all progress and reset to defaults. */
  reset() {
    this._data = defaultSave();
    if (this._storage) {
      try {
        this._storage.removeItem(SAVE_KEY);
      } catch {
        /* ignore */
      }
    }
  }
}
