import { describe, it, expect } from 'vitest';
import { Vehicles, getVehicle, qualifyingUnlocks } from '../src/config/vehicles.js';

describe('vehicles', () => {
  it('always includes the default scout', () => {
    expect(getVehicle('scout').id).toBe('scout');
  });

  it('falls back to the first vehicle for unknown ids', () => {
    expect(getVehicle('does-not-exist')).toBe(Vehicles[0]);
  });

  it('unlocks only the default at zero progress', () => {
    const unlocks = qualifyingUnlocks({ highScore: 0, totalRuns: 0 });
    expect(unlocks).toEqual(['scout']);
  });

  it('unlocks score-gated vehicles once the score is met', () => {
    const unlocks = qualifyingUnlocks({ highScore: 5000, totalRuns: 0 });
    expect(unlocks).toContain('sprinter');
    expect(unlocks).not.toContain('phantom'); // needs 15000
  });

  it('unlocks run-gated vehicles once run count is met', () => {
    const unlocks = qualifyingUnlocks({ highScore: 0, totalRuns: 10 });
    expect(unlocks).toContain('hauler');
  });

  it('unlocks everything at full progress', () => {
    const unlocks = qualifyingUnlocks({ highScore: 999999, totalRuns: 999 });
    expect(unlocks).toHaveLength(Vehicles.length);
  });
});
