import { describe, it, expect, beforeEach } from 'vitest';
import { SaveManager } from '../src/core/SaveManager.js';
import { SAVE_KEY } from '../src/config/constants.js';

/** Minimal in-memory Storage stub implementing the Web Storage API surface used. */
function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  };
}

describe('SaveManager', () => {
  /** @type {ReturnType<typeof makeStorage>} */
  let storage;
  /** @type {SaveManager} */
  let save;

  beforeEach(() => {
    storage = makeStorage();
    save = new SaveManager(/** @type {any} */ (storage));
  });

  it('starts from sensible defaults', () => {
    const data = save.get();
    expect(data.highScore).toBe(0);
    expect(data.unlockedVehicles).toContain('scout');
    expect(data.settings.masterVolume).toBeCloseTo(0.8);
  });

  it('persists updates across instances', () => {
    save.update({ selectedVehicle: 'hauler' });
    const reloaded = new SaveManager(/** @type {any} */ (storage));
    expect(reloaded.get().selectedVehicle).toBe('hauler');
  });

  it('records runs and tracks high scores', () => {
    const first = save.recordRun({ mode: 'endless', score: 1200 });
    expect(first.isHighScore).toBe(true);
    expect(first.data.highScore).toBe(1200);
    expect(first.data.totalRuns).toBe(1);

    const second = save.recordRun({ mode: 'endless', score: 800 });
    expect(second.isHighScore).toBe(false);
    expect(second.data.highScore).toBe(1200);
    expect(second.data.highScoresByMode.endless).toBe(1200);
    expect(second.data.totalRuns).toBe(2);
  });

  it('sanitises invalid scores', () => {
    const { data } = save.recordRun({ mode: 'endless', score: NaN });
    expect(data.highScore).toBe(0);
    const neg = save.recordRun({ mode: 'endless', score: -50 });
    expect(neg.data.highScore).toBe(0);
  });

  it('tracks daily bests by day id', () => {
    save.recordRun({ mode: 'daily', score: 500, dayId: '2026-07-11' });
    save.recordRun({ mode: 'daily', score: 300, dayId: '2026-07-11' });
    expect(save.get().dailyBest['2026-07-11']).toBe(500);
  });

  it('unlockVehicle is idempotent', () => {
    save.unlockVehicle('sprinter');
    save.unlockVehicle('sprinter');
    const unlocked = save.get().unlockedVehicles.filter((v) => v === 'sprinter');
    expect(unlocked).toHaveLength(1);
  });

  it('recovers from a corrupt payload without throwing', () => {
    storage.setItem(SAVE_KEY, '{ not valid json ');
    const recovered = new SaveManager(/** @type {any} */ (storage));
    expect(recovered.get().highScore).toBe(0);
  });

  it('merges partial persisted data over defaults', () => {
    storage.setItem(SAVE_KEY, JSON.stringify({ highScore: 999 }));
    const loaded = new SaveManager(/** @type {any} */ (storage));
    const data = loaded.get();
    expect(data.highScore).toBe(999);
    // Defaults for unspecified fields survive.
    expect(data.settings.masterVolume).toBeCloseTo(0.8);
    expect(data.unlockedVehicles).toContain('scout');
  });

  it('works with no storage backend (in-memory fallback)', () => {
    const memoryless = new SaveManager(null);
    expect(() => memoryless.recordRun({ mode: 'endless', score: 10 })).not.toThrow();
    expect(memoryless.get().highScore).toBe(10);
  });

  it('reset() wipes progress', () => {
    save.recordRun({ mode: 'endless', score: 5000 });
    save.reset();
    expect(save.get().highScore).toBe(0);
    expect(storage.getItem(SAVE_KEY)).toBeNull();
  });
});
