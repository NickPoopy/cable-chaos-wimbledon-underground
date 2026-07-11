import { describe, it, expect } from 'vitest';
import { clamp, lerp, damp, mapRange, wrap, formatTime } from '../src/utils/math.js';

describe('clamp', () => {
  it('returns the value when within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('clamps below and above the range', () => {
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });

  it('handles equal bounds', () => {
    expect(clamp(7, 3, 3)).toBe(3);
  });

  it('throws when min > max', () => {
    expect(() => clamp(1, 10, 0)).toThrow(RangeError);
  });
});

describe('lerp', () => {
  it('interpolates endpoints and midpoint', () => {
    expect(lerp(0, 10, 0)).toBe(0);
    expect(lerp(0, 10, 1)).toBe(10);
    expect(lerp(0, 10, 0.5)).toBe(5);
  });
});

describe('damp', () => {
  it('moves toward the target and never overshoots', () => {
    let v = 0;
    for (let i = 0; i < 100; i++) v = damp(v, 100, 10, 1 / 60);
    expect(v).toBeGreaterThan(99);
    expect(v).toBeLessThanOrEqual(100);
  });

  it('is stable at the target', () => {
    expect(damp(50, 50, 10, 0.016)).toBeCloseTo(50);
  });
});

describe('mapRange', () => {
  it('maps proportionally', () => {
    expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
  });

  it('returns outMin for a zero-width input range', () => {
    expect(mapRange(5, 4, 4, 1, 9)).toBe(1);
  });
});

describe('wrap', () => {
  it('wraps positive and negative values into [0, max)', () => {
    expect(wrap(7, 5)).toBe(2);
    expect(wrap(-1, 5)).toBe(4);
    expect(wrap(5, 5)).toBe(0);
  });
});

describe('formatTime', () => {
  it('formats minutes and zero-padded seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(9)).toBe('0:09');
    expect(formatTime(75)).toBe('1:15');
    expect(formatTime(600)).toBe('10:00');
  });

  it('never renders negative time', () => {
    expect(formatTime(-10)).toBe('0:00');
  });
});
