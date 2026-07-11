/**
 * Procedural audio engine built on the Web Audio API.
 *
 * Consistent with the project's zero-binary-asset philosophy (see ADR-0002),
 * every sound is synthesised at runtime — there are no audio files to ship,
 * license, or optimise. The manager owns a single `AudioContext`, a master gain
 * for global volume/mute, and a small library of one-shot "voices".
 *
 * It is defensive: if the Web Audio API is unavailable, or the context cannot be
 * created (e.g. autoplay policy before a user gesture), every method degrades to
 * a silent no-op rather than throwing. The synthesis math is separated into pure
 * helpers so it can be unit-tested without an audio device.
 */

/** @typedef {'pickup'|'bonus'|'crash'|'boost'|'powerup'|'uiSelect'} SfxName */

/**
 * Voice definitions: pure data describing each one-shot sound. Kept exported and
 * side-effect-free so tests can assert on the sound design without playback.
 * @type {Record<SfxName, { type: OscillatorType, from: number, to: number, duration: number, gain: number }>}
 */
export const SFX = Object.freeze({
  pickup: { type: 'triangle', from: 660, to: 990, duration: 0.12, gain: 0.35 },
  bonus: { type: 'square', from: 520, to: 1040, duration: 0.18, gain: 0.3 },
  powerup: { type: 'sawtooth', from: 440, to: 880, duration: 0.25, gain: 0.3 },
  boost: { type: 'sawtooth', from: 220, to: 660, duration: 0.35, gain: 0.32 },
  crash: { type: 'square', from: 300, to: 70, duration: 0.3, gain: 0.4 },
  uiSelect: { type: 'triangle', from: 480, to: 640, duration: 0.08, gain: 0.25 },
});

/**
 * Clamp and shape a raw 0..1 volume into a gain value. Exposed for testing.
 * @param {number} volume
 * @param {boolean} muted
 * @returns {number}
 */
export function computeMasterGain(volume, muted) {
  if (muted) return 0;
  const v = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  // Perceptual-ish curve: quieter at the low end.
  return v * v;
}

export class AudioManager {
  /**
   * @param {object} [opts]
   * @param {typeof globalThis.AudioContext} [opts.AudioContextClass] - injectable for tests
   * @param {number} [opts.volume]
   * @param {boolean} [opts.muted]
   */
  constructor({ AudioContextClass, volume = 0.8, muted = false } = {}) {
    this._volume = volume;
    this._muted = muted;
    /** @type {AudioContext | null} */
    this._ctx = null;
    /** @type {GainNode | null} */
    this._master = null;

    const Ctor =
      AudioContextClass ??
      (typeof window !== 'undefined'
        ? window.AudioContext || /** @type {any} */ (window).webkitAudioContext
        : undefined);

    if (Ctor) {
      try {
        this._ctx = new Ctor();
        this._master = this._ctx.createGain();
        this._master.gain.value = computeMasterGain(this._volume, this._muted);
        this._master.connect(this._ctx.destination);
      } catch {
        this._ctx = null;
        this._master = null;
      }
    }
  }

  /** @returns {boolean} whether real audio output is available */
  get isAvailable() {
    return !!this._ctx && !!this._master;
  }

  get muted() {
    return this._muted;
  }

  get volume() {
    return this._volume;
  }

  /**
   * Browsers suspend the AudioContext until a user gesture. Call this from the
   * first pointer/key event to unlock playback.
   */
  resume() {
    if (this._ctx && this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
  }

  /** @param {number} volume 0..1 */
  setVolume(volume) {
    this._volume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : this._volume;
    this._applyMaster();
  }

  /** @param {boolean} muted */
  setMuted(muted) {
    this._muted = !!muted;
    this._applyMaster();
  }

  /** Toggle mute and return the new state. */
  toggleMute() {
    this.setMuted(!this._muted);
    return this._muted;
  }

  _applyMaster() {
    if (!this._master || !this._ctx) return;
    const target = computeMasterGain(this._volume, this._muted);
    // Short ramp avoids clicks.
    const now = this._ctx.currentTime;
    this._master.gain.cancelScheduledValues(now);
    this._master.gain.setTargetAtTime(target, now, 0.01);
  }

  /**
   * Play a named one-shot sound. No-ops silently when audio is unavailable or
   * muted, or when the sound name is unknown.
   * @param {SfxName} name
   */
  play(name) {
    if (!this.isAvailable || this._muted) return;
    const def = SFX[name];
    if (!def) return;
    const ctx = /** @type {AudioContext} */ (this._ctx);
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = def.type;
    osc.frequency.setValueAtTime(def.from, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, def.to), now + def.duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(def.gain, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + def.duration);

    osc.connect(gain);
    gain.connect(/** @type {GainNode} */ (this._master));
    osc.start(now);
    osc.stop(now + def.duration + 0.02);
  }

  /** Release audio resources. */
  destroy() {
    try {
      this._master?.disconnect();
      this._ctx?.close?.();
    } catch {
      /* ignore */
    }
    this._ctx = null;
    this._master = null;
  }
}
