import { describe, it, expect, beforeEach } from 'vitest';
import { ScoreSystem } from '../src/systems/ScoreSystem.js';
import { EventBus } from '../src/core/EventBus.js';
import { CollectableType, Events } from '../src/config/constants.js';
import { ScoreConfig } from '../src/config/balance.js';

describe('ScoreSystem', () => {
  /** @type {EventBus} */
  let bus;
  /** @type {ScoreSystem} */
  let score;

  beforeEach(() => {
    bus = new EventBus();
    score = new ScoreSystem(bus);
  });

  it('starts at zero with a x1 multiplier', () => {
    expect(score.score).toBe(0);
    expect(score.multiplier).toBe(1);
  });

  it('awards base points for a collectable', () => {
    score.awardCollectable(CollectableType.FIBRE);
    expect(score.score).toBe(ScoreConfig.points[CollectableType.FIBRE]);
  });

  it('scales points by the current multiplier', () => {
    score.bumpMultiplier(2); // multiplier -> 3
    expect(score.multiplier).toBe(3);
    score.addPoints(100);
    expect(score.score).toBe(300);
  });

  it('caps the multiplier at the configured maximum', () => {
    for (let i = 0; i < 20; i++) score.bumpMultiplier(1);
    expect(score.multiplier).toBe(ScoreConfig.maxMultiplier);
  });

  it('emits score and multiplier change events', () => {
    const scoreEvents = [];
    const multEvents = [];
    bus.on(Events.SCORE_CHANGED, (s) => scoreEvents.push(s));
    bus.on(Events.MULTIPLIER_CHANGED, (m) => multEvents.push(m));
    score.addPoints(50);
    score.bumpMultiplier(1);
    expect(scoreEvents.at(-1)).toBe(50);
    expect(multEvents.at(-1)).toBe(2);
  });

  it('ignores non-positive or non-finite point awards', () => {
    expect(score.addPoints(0)).toBe(0);
    expect(score.addPoints(-100)).toBe(0);
    expect(score.addPoints(NaN)).toBe(0);
    expect(score.score).toBe(0);
  });

  it('accrues distance points over time', () => {
    score.update(1, 1); // one second at factor 1
    expect(score.score).toBe(ScoreConfig.distancePointsPerSecond);
  });

  it('decays the multiplier after the decay window', () => {
    score.bumpMultiplier(2); // -> 3
    score.update(ScoreConfig.multiplierDecaySeconds + 0.01, 0);
    expect(score.multiplier).toBe(2);
  });

  it('does not decay below x1', () => {
    score.update(ScoreConfig.multiplierDecaySeconds * 10, 0);
    expect(score.multiplier).toBe(1);
  });

  it('reset() returns to the initial state', () => {
    score.addPoints(500);
    score.bumpMultiplier(3);
    score.reset();
    expect(score.score).toBe(0);
    expect(score.multiplier).toBe(1);
  });

  it('ignores non-positive delta time', () => {
    score.addPoints(100);
    const before = score.score;
    score.update(0, 1);
    score.update(-1, 1);
    expect(score.score).toBe(before);
  });
});
