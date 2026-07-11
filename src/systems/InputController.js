import { clamp } from '../utils/math.js';

/**
 * @typedef {object} InputState
 * @property {number} throttle - -1 (reverse) .. 1 (forward)
 * @property {number} steer - -1 (left) .. 1 (right)
 * @property {boolean} boost - boost held this frame
 * @property {boolean} pausePressed - edge-triggered pause request
 */

/**
 * Unifies keyboard, gamepad and touch into a single normalised {@link InputState}.
 *
 * Consumers read {@link InputController#state} once per frame and never touch
 * raw devices, so control sources can be added or swapped without changing
 * gameplay code. Touch zones are computed from the camera viewport so they
 * track resizes.
 */
export class InputController {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    /** @type {InputState} */
    this.state = { throttle: 0, steer: 0, boost: false, pausePressed: false };

    this._touch = { steer: 0, throttle: 0, boost: false };
    this._pauseLatch = false;

    this._setupKeyboard();
    this._setupTouch();
  }

  _setupKeyboard() {
    const kb = this.scene.input?.keyboard;
    if (!kb) return;
    this.keys = kb.addKeys({
      up: 'UP',
      down: 'DOWN',
      left: 'LEFT',
      right: 'RIGHT',
      w: 'W',
      a: 'A',
      s: 'S',
      d: 'D',
      boost: 'SPACE',
      pause: 'ESC',
      pauseP: 'P',
    });
  }

  _setupTouch() {
    const input = this.scene.input;
    if (!input) return;
    // Pointer-driven virtual controls: left half steers by pointer x offset,
    // holding anywhere applies throttle, a tap on the right edge boosts.
    input.on('pointerdown', this._onPointer, this);
    input.on('pointermove', this._onPointer, this);
    input.on('pointerup', this._onPointerUp, this);
  }

  /** @param {Phaser.Input.Pointer} pointer */
  _onPointer(pointer) {
    if (!pointer.isDown) return;
    const cam = this.scene.cameras?.main;
    const width = cam?.width ?? this.scene.scale.width;
    const height = cam?.height ?? this.scene.scale.height;
    // Steer: horizontal position relative to centre.
    this._touch.steer = clamp((pointer.x - width / 2) / (width / 2), -1, 1);
    // Throttle forward while touching the top 75%; reverse in the bottom band.
    this._touch.throttle = pointer.y < height * 0.75 ? 1 : -0.6;
    // Boost when touching the far-right column.
    this._touch.boost = pointer.x > width * 0.85;
  }

  _onPointerUp() {
    this._touch.steer = 0;
    this._touch.throttle = 0;
    this._touch.boost = false;
  }

  /** Read gamepad axes/buttons if a pad is connected. */
  _readGamepad() {
    const pad = this.scene.input?.gamepad?.getPad?.(0);
    if (!pad) return null;
    const steer = Math.abs(pad.leftStick?.x ?? 0) > 0.15 ? pad.leftStick.x : 0;
    // Right trigger (R2) throttle, A button boost, Start pauses.
    const throttle = pad.R2 ?? pad.buttons?.[7]?.value ?? 0;
    const brake = pad.L2 ?? pad.buttons?.[6]?.value ?? 0;
    return {
      steer,
      throttle: throttle - brake,
      boost: !!(pad.A ?? pad.buttons?.[0]?.pressed),
      pause: !!pad.buttons?.[9]?.pressed,
    };
  }

  /**
   * Recompute {@link InputController#state}. Call once per frame before use.
   * Later sources override earlier ones only when they express intent, so a
   * player can mix devices (e.g. steer on keyboard, boost on touch).
   */
  update() {
    let throttle = 0;
    let steer = 0;
    let boost = false;
    let pauseDown = false;

    const k = this.keys;
    if (k) {
      if (k.up.isDown || k.w.isDown) throttle += 1;
      if (k.down.isDown || k.s.isDown) throttle -= 1;
      if (k.left.isDown || k.a.isDown) steer -= 1;
      if (k.right.isDown || k.d.isDown) steer += 1;
      boost = boost || k.boost.isDown;
      pauseDown = pauseDown || k.pause.isDown || k.pauseP.isDown;
    }

    // Touch layer.
    if (this._touch.throttle !== 0) throttle += this._touch.throttle;
    if (this._touch.steer !== 0) steer += this._touch.steer;
    boost = boost || this._touch.boost;

    // Gamepad layer.
    const gp = this._readGamepad();
    if (gp) {
      if (gp.throttle !== 0) throttle += gp.throttle;
      if (gp.steer !== 0) steer += gp.steer;
      boost = boost || gp.boost;
      pauseDown = pauseDown || gp.pause;
    }

    // Edge-detect pause so a held key fires once.
    const pausePressed = pauseDown && !this._pauseLatch;
    this._pauseLatch = pauseDown;

    this.state.throttle = clamp(throttle, -1, 1);
    this.state.steer = clamp(steer, -1, 1);
    this.state.boost = boost;
    this.state.pausePressed = pausePressed;
    return this.state;
  }

  destroy() {
    const input = this.scene.input;
    if (input) {
      input.off('pointerdown', this._onPointer, this);
      input.off('pointermove', this._onPointer, this);
      input.off('pointerup', this._onPointerUp, this);
    }
  }
}
