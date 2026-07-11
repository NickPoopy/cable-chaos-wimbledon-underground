import Phaser from 'phaser';
import { SceneKeys, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { Button } from '../ui/Button.js';
import { TextureKeys } from '../core/TextureFactory.js';

/**
 * Settings menu: master volume, mute, reduced motion, and a save reset. All
 * changes persist immediately through the SaveManager and are applied live to
 * the AudioManager. Reachable from the main menu; returns to it on Back.
 */
export class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.SETTINGS });
  }

  create() {
    /** @type {import('../core/SaveManager.js').SaveManager} */
    this.save = this.registry.get('save');
    /** @type {import('../core/AudioManager.js').AudioManager} */
    this.audio = this.registry.get('audio');

    this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, TextureKeys.tunnelTile)
      .setOrigin(0)
      .setAlpha(0.5);
    this.add
      .text(GAME_WIDTH / 2, 64, 'SETTINGS', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '40px',
        color: '#35e07f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const cx = GAME_WIDTH / 2;
    this._buildVolumeRow(cx, 150);
    this._buildToggleRow(
      cx,
      220,
      'Mute',
      () => this._toggleMute(),
      () => this.save.get().settings.muted,
    );
    this._buildToggleRow(
      cx,
      280,
      'Reduced motion',
      () => this._toggleReducedMotion(),
      () => this.save.get().settings.reducedMotion,
    );

    new Button(this, cx, 360, {
      label: 'Reset all progress',
      width: 300,
      onClick: () => this._confirmReset(),
    });

    new Button(this, cx, GAME_HEIGHT - 60, {
      label: 'Back',
      width: 220,
      onClick: () => this.scene.start(SceneKeys.MENU),
    });

    this.input.keyboard.once('keydown-ESC', () => this.scene.start(SceneKeys.MENU));
  }

  _buildVolumeRow(cx, y) {
    this.add
      .text(cx - 200, y, 'Volume', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#eafff2',
      })
      .setOrigin(0, 0.5);

    this._volumeLabel = this.add
      .text(cx + 150, y, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#9fe8c0',
      })
      .setOrigin(1, 0.5);

    new Button(this, cx + 20, y, {
      label: '–',
      width: 44,
      height: 40,
      onClick: () => this._nudgeVolume(-0.1),
    });
    new Button(this, cx + 80, y, {
      label: '+',
      width: 44,
      height: 40,
      onClick: () => this._nudgeVolume(0.1),
    });

    this._renderVolume();
  }

  _buildToggleRow(cx, y, label, onToggle, getState) {
    this.add
      .text(cx - 200, y, label, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#eafff2',
      })
      .setOrigin(0, 0.5);
    const btn = new Button(this, cx + 60, y, {
      label: getState() ? 'ON' : 'OFF',
      width: 100,
      height: 40,
      onClick: () => {
        onToggle();
        btn.label.setText(getState() ? 'ON' : 'OFF');
      },
    });
  }

  _renderVolume() {
    const v = Math.round(this.save.get().settings.masterVolume * 100);
    this._volumeLabel.setText(`${v}%`);
  }

  _nudgeVolume(delta) {
    const current = this.save.get().settings.masterVolume;
    const next = Math.min(1, Math.max(0, Math.round((current + delta) * 100) / 100));
    this.save.update({ settings: { ...this.save.get().settings, masterVolume: next } });
    this.audio?.setVolume(next);
    this._renderVolume();
    this.audio?.play('uiSelect');
  }

  _toggleMute() {
    const next = !this.save.get().settings.muted;
    this.save.update({ settings: { ...this.save.get().settings, muted: next } });
    this.audio?.setMuted(next);
  }

  _toggleReducedMotion() {
    const next = !this.save.get().settings.reducedMotion;
    this.save.update({ settings: { ...this.save.get().settings, reducedMotion: next } });
  }

  _confirmReset() {
    if (this._resetArmed) {
      this.save.reset();
      this.audio?.setVolume(this.save.get().settings.masterVolume);
      this.audio?.setMuted(this.save.get().settings.muted);
      this.scene.start(SceneKeys.MENU);
      return;
    }
    this._resetArmed = true;
    const warn = this.add
      .text(GAME_WIDTH / 2, 400, 'Are you sure? Click "Reset all progress" again to confirm.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#ff5a3c',
      })
      .setOrigin(0.5);
    this.time.delayedCall(4000, () => {
      this._resetArmed = false;
      warn.destroy();
    });
  }
}
