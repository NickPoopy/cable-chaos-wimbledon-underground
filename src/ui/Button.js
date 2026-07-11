import Phaser from 'phaser';

/**
 * A reusable, accessible-ish menu button built from a Graphics background and a
 * Text label. Handles hover, press, keyboard focus highlight and click/activate
 * in one place so scenes don't re-implement button behaviour.
 */
export class Button extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {object} opts
   * @param {string} opts.label
   * @param {() => void} opts.onClick
   * @param {number} [opts.width]
   * @param {number} [opts.height]
   * @param {string} [opts.subtitle]
   */
  constructor(scene, x, y, { label, onClick, width = 260, height = 52, subtitle }) {
    super(scene, x, y);
    scene.add.existing(this);

    this.w = width;
    this.h = height;
    this._onClick = onClick;
    this._focused = false;

    this.bg = scene.add.graphics();
    this.add(this.bg);

    this.label = scene.add
      .text(0, subtitle ? -8 : 0, label, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#eafff2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add(this.label);

    if (subtitle) {
      this.subtitle = scene.add
        .text(0, 14, subtitle, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '12px',
          color: '#9fe8c0',
        })
        .setOrigin(0.5);
      this.add(this.subtitle);
    }

    this._render(0x16202b);

    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerover', () => this._render(0x1f3242));
    this.on('pointerout', () => this._render(this._focused ? 0x24405a : 0x16202b));
    this.on('pointerdown', () => this._render(0x0f1620));
    this.on('pointerup', () => {
      this._render(0x1f3242);
      this.activate();
    });
  }

  /** @param {number} fill */
  _render(fill) {
    this.bg.clear();
    this.bg.fillStyle(fill, 1);
    this.bg.fillRoundedRect(-this.w / 2, -this.h / 2, this.w, this.h, 8);
    this.bg.lineStyle(2, this._focused ? 0x35e07f : 0x1c7a45, 1);
    this.bg.strokeRoundedRect(-this.w / 2, -this.h / 2, this.w, this.h, 8);
  }

  setFocused(focused) {
    this._focused = focused;
    this._render(focused ? 0x24405a : 0x16202b);
    return this;
  }

  activate() {
    this.scene.registry.get('audio')?.play('uiSelect');
    this._onClick?.();
  }
}
