import { describe, it, expect } from 'vitest';
import { LevelGenerator } from '../src/systems/LevelGenerator.js';
import { difficultyAt } from '../src/config/balance.js';

describe('LevelGenerator', () => {
  it('is deterministic for a given seed', () => {
    const a = new LevelGenerator({ seed: 555, laneCount: 5 });
    const b = new LevelGenerator({ seed: 555, laneCount: 5 });
    const sa = a.advance(2000, 30);
    const sb = b.advance(2000, 30);
    expect(sa).toEqual(sb);
  });

  it('only emits spawns after crossing a full row spacing', () => {
    const gen = new LevelGenerator({ seed: 1, rowSpacing: 200 });
    expect(gen.advance(100, 10)).toEqual([]); // half a row, no spawns
    const spawns = gen.advance(150, 10); // now total 250 -> one row crossed
    expect(Array.isArray(spawns)).toBe(true);
  });

  it('never fully blocks a row (open-lane guarantee)', () => {
    const laneCount = 5;
    const gen = new LevelGenerator({ seed: 3, laneCount, rowSpacing: 100 });
    // Advance far enough to generate many rows at high difficulty.
    for (let step = 0; step < 200; step++) {
      const spawns = gen.advance(100, 120);
      const obstacleLanes = spawns.filter((s) => s.kind === 'obstacle').map((s) => s.lane);
      const uniqueBlocked = new Set(obstacleLanes);
      // At least two lanes must remain unblocked every row.
      expect(uniqueBlocked.size).toBeLessThanOrEqual(laneCount - 2);
    }
  });

  it('emits only valid lanes and kinds', () => {
    const laneCount = 5;
    const gen = new LevelGenerator({ seed: 9, laneCount, rowSpacing: 100 });
    for (let step = 0; step < 100; step++) {
      for (const s of gen.advance(100, 60)) {
        expect(s.lane).toBeGreaterThanOrEqual(0);
        expect(s.lane).toBeLessThan(laneCount);
        expect(['obstacle', 'collectable']).toContain(s.kind);
        expect(typeof s.type).toBe('string');
      }
    }
  });

  it('maps lanes to evenly spaced, in-bounds x positions', () => {
    const gen = new LevelGenerator({ seed: 1, laneCount: 5 });
    const left = 100;
    const right = 500;
    const xs = Array.from({ length: 5 }, (_, i) => gen.laneToX(i, left, right));
    expect(xs[0]).toBeGreaterThan(left);
    expect(xs[4]).toBeLessThan(right);
    // Monotonic increasing and equally spaced.
    const gaps = xs.slice(1).map((x, i) => x - xs[i]);
    for (const g of gaps) expect(g).toBeCloseTo(gaps[0]);
  });
});

describe('difficultyAt', () => {
  it('increases scroll speed and obstacle density over time', () => {
    const early = difficultyAt(0);
    const late = difficultyAt(120);
    expect(late.scrollSpeed).toBeGreaterThan(early.scrollSpeed);
    expect(late.obstacleDensity).toBeGreaterThan(early.obstacleDensity);
  });

  it('clamps negative time to the starting difficulty', () => {
    expect(difficultyAt(-50)).toEqual(difficultyAt(0));
  });

  it('saturates rather than growing without bound', () => {
    const far = difficultyAt(100000);
    expect(far.scrollSpeed).toBeLessThan(420);
    expect(far.obstacleDensity).toBeLessThan(0.9);
  });
});
