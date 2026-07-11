import { describe, it, expect, vi } from 'vitest';
import { AudioManager, computeMasterGain, SFX } from '../src/core/AudioManager.js';

describe('computeMasterGain', () => {
  it('returns 0 when muted regardless of volume', () => {
    expect(computeMasterGain(1, true)).toBe(0);
    expect(computeMasterGain(0.5, true)).toBe(0);
  });

  it('applies a perceptual (squared) curve', () => {
    expect(computeMasterGain(1, false)).toBe(1);
    expect(computeMasterGain(0.5, false)).toBeCloseTo(0.25);
    expect(computeMasterGain(0, false)).toBe(0);
  });

  it('clamps out-of-range and non-finite volumes', () => {
    expect(computeMasterGain(2, false)).toBe(1);
    expect(computeMasterGain(-1, false)).toBe(0);
    expect(computeMasterGain(NaN, false)).toBe(0);
  });
});

describe('SFX library', () => {
  it('defines a coherent voice for every named sound', () => {
    for (const [name, def] of Object.entries(SFX)) {
      expect(def.duration, name).toBeGreaterThan(0);
      expect(def.gain, name).toBeGreaterThan(0);
      expect(def.from, name).toBeGreaterThan(0);
      expect(def.to, name).toBeGreaterThan(0);
      expect(['sine', 'square', 'sawtooth', 'triangle'], name).toContain(def.type);
    }
  });
});

/**
 * A minimal Web Audio API stub that records node graph interactions so we can
 * assert behaviour without a real audio device.
 */
function makeAudioContextStub() {
  const events = { oscStarted: 0, oscStopped: 0 };
  class GainStub {
    constructor() {
      this.gain = {
        value: 1,
        setValueAtTime: vi.fn(),
        cancelScheduledValues: vi.fn(),
        setTargetAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      };
    }
    connect() {}
    disconnect() {}
  }
  class OscStub {
    constructor() {
      this.frequency = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() };
      this.type = 'sine';
    }
    connect() {}
    start() {
      events.oscStarted++;
    }
    stop() {
      events.oscStopped++;
    }
  }
  class CtxStub {
    constructor() {
      this.state = 'running';
      this.currentTime = 0;
      this.destination = {};
      this._events = events;
    }
    createGain() {
      return new GainStub();
    }
    createOscillator() {
      return new OscStub();
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    close() {}
  }
  return { CtxStub, events };
}

describe('AudioManager', () => {
  it('degrades to a silent no-op when Web Audio is unavailable', () => {
    const audio = new AudioManager({ AudioContextClass: undefined });
    expect(audio.isAvailable).toBe(false);
    // Should not throw.
    expect(() => audio.play('pickup')).not.toThrow();
    expect(() => audio.setVolume(0.5)).not.toThrow();
    expect(() => audio.toggleMute()).not.toThrow();
  });

  it('creates a node graph and plays a known sound', () => {
    const { CtxStub, events } = makeAudioContextStub();
    const audio = new AudioManager({ AudioContextClass: CtxStub, volume: 0.8, muted: false });
    expect(audio.isAvailable).toBe(true);
    audio.play('pickup');
    expect(events.oscStarted).toBe(1);
    expect(events.oscStopped).toBe(1);
  });

  it('does not play while muted', () => {
    const { CtxStub, events } = makeAudioContextStub();
    const audio = new AudioManager({ AudioContextClass: CtxStub, muted: true });
    audio.play('pickup');
    expect(events.oscStarted).toBe(0);
  });

  it('ignores unknown sound names', () => {
    const { CtxStub, events } = makeAudioContextStub();
    const audio = new AudioManager({ AudioContextClass: CtxStub });
    // @ts-expect-error intentional invalid name
    audio.play('does-not-exist');
    expect(events.oscStarted).toBe(0);
  });

  it('toggleMute flips and reports state', () => {
    const { CtxStub } = makeAudioContextStub();
    const audio = new AudioManager({ AudioContextClass: CtxStub, muted: false });
    expect(audio.toggleMute()).toBe(true);
    expect(audio.muted).toBe(true);
    expect(audio.toggleMute()).toBe(false);
  });

  it('setVolume clamps and stores the value', () => {
    const { CtxStub } = makeAudioContextStub();
    const audio = new AudioManager({ AudioContextClass: CtxStub });
    audio.setVolume(5);
    expect(audio.volume).toBe(1);
    audio.setVolume(-3);
    expect(audio.volume).toBe(0);
  });
});
