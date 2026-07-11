import Phaser from 'phaser';
import { SceneKeys, GAME_WIDTH, GAME_HEIGHT, GameMode } from '../config/constants.js';
import { Button } from '../ui/Button.js';
import { Vehicles, getVehicle, qualifyingUnlocks } from '../config/vehicles.js';
import { TextureKeys } from '../core/TextureFactory.js';

/**
 * Main menu: title, mode selection, a compact garage for choosing/unlocking
 * vehicles, and high-score display. Supports mouse/touch and keyboard (arrow
 * keys + Enter) navigation.
 */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.MENU });
  }

  create() {
    /** @type {import('../core/SaveManager.js').SaveManager} */
    this.save = this.registry.get('save');

    // Reconcile unlocks with current progress on entry.
    const data = this.save.get();
    for (const id of qualifyingUnlocks(data)) this.save.unlockVehicle(id);

    this._drawBackground();
    this._drawTitle();
    this._buildButtons();
    this._buildGarage();
    this._buildFooter();
    this._setupKeyboardNav();
  }

  _drawBackground() {
    this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, TextureKeys.tunnelTile)
      .setOrigin(0)
      .setAlpha(0.5);
    // Animated warning lights along the edges.
    for (let i = 0; i < 6; i++) {
      const light = this.add.image(30, 60 + i * 80, TextureKeys.warningLight).setAlpha(0.4);
      this.tweens.add({
        targets: light,
        alpha: 1,
        yoyo: true,
        repeat: -1,
        duration: 700,
        delay: i * 120,
      });
      const r = this.add
        .image(GAME_WIDTH - 30, 60 + i * 80, TextureKeys.warningLight)
        .setAlpha(0.4);
      this.tweens.add({
        targets: r,
        alpha: 1,
        yoyo: true,
        repeat: -1,
        duration: 700,
        delay: i * 160,
      });
    }
  }

  _drawTitle() {
    this.add
      .text(GAME_WIDTH / 2, 70, 'CABLE CHAOS', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '52px',
        color: '#35e07f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setShadow(0, 3, '#0a0e14', 6);
    this.add
      .text(GAME_WIDTH / 2, 110, 'WIMBLEDON UNDERGROUND', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#9fe8c0',
        letterSpacing: 4,
      })
      .setOrigin(0.5);
  }

  _buildButtons() {
    const startX = GAME_WIDTH / 2 - 150;
    const y0 = 180;
    /** @type {Button[]} */
    this.buttons = [];

    const modes = [
      {
        label: 'Story Mode',
        subtitle: 'Reconnect the network across 5 tunnels',
        mode: GameMode.STORY,
      },
      {
        label: 'Endless Run',
        subtitle: 'How far can you get before kickoff?',
        mode: GameMode.ENDLESS,
      },
      {
        label: 'Daily Challenge',
        subtitle: 'One seeded run, resets each day',
        mode: GameMode.DAILY,
      },
    ];

    modes.forEach((m, i) => {
      const btn = new Button(this, startX, y0 + i * 66, {
        label: m.label,
        subtitle: m.subtitle,
        width: 300,
        onClick: () => this._startGame(m.mode),
      });
      this.buttons.push(btn);
    });

    this.buttons.push(
      new Button(this, startX, y0 + modes.length * 66, {
        label: 'Settings',
        width: 300,
        height: 44,
        onClick: () => this.scene.start(SceneKeys.SETTINGS),
      }),
    );
  }

  _buildGarage() {
    const panelX = GAME_WIDTH / 2 + 210;
    const panelY = 220;
    this.add
      .text(panelX, panelY - 70, 'GARAGE', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#35e07f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this._vehicleIndex = Math.max(
      0,
      Vehicles.findIndex((v) => v.id === this.save.get().selectedVehicle),
    );

    this._vehiclePreview = this.add.image(panelX, panelY, TextureKeys.buggy).setScale(2);
    this._vehicleName = this.add
      .text(panelX, panelY + 70, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#eafff2',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: 200 },
      })
      .setOrigin(0.5);
    this._vehicleDesc = this.add
      .text(panelX, panelY + 96, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#9fe8c0',
        align: 'center',
        wordWrap: { width: 190 },
      })
      .setOrigin(0.5);

    new Button(this, panelX - 70, panelY + 150, {
      label: '‹',
      width: 44,
      height: 40,
      onClick: () => this._cycleVehicle(-1),
    });
    new Button(this, panelX + 70, panelY + 150, {
      label: '›',
      width: 44,
      height: 40,
      onClick: () => this._cycleVehicle(1),
    });

    this._refreshGarage();
  }

  _cycleVehicle(dir) {
    this._vehicleIndex = (this._vehicleIndex + dir + Vehicles.length) % Vehicles.length;
    this._refreshGarage();
  }

  _refreshGarage() {
    const vehicle = Vehicles[this._vehicleIndex];
    const data = this.save.get();
    const unlocked = data.unlockedVehicles.includes(vehicle.id);

    this._vehiclePreview.setTint(unlocked ? vehicle.tint : 0x444c55);
    this._vehicleName.setText(vehicle.name + (unlocked ? '' : '  🔒'));
    this._vehicleDesc.setText(unlocked ? vehicle.description : (vehicle.unlock.label ?? 'Locked'));

    if (unlocked) this.save.update({ selectedVehicle: vehicle.id });
  }

  _buildFooter() {
    const data = this.save.get();
    this.add
      .text(
        GAME_WIDTH / 2,
        GAME_HEIGHT - 26,
        `Best: ${data.highScore.toLocaleString()}   ·   Runs: ${data.totalRuns}`,
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#6f9c85',
        },
      )
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 8, 'Arrows/WASD steer · Space boost · Esc pause', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#4d6b5b',
      })
      .setOrigin(0.5);
  }

  _setupKeyboardNav() {
    this._focusIndex = 0;
    this.buttons[0]?.setFocused(true);
    const kb = this.input.keyboard;
    kb.on('keydown-DOWN', () => this._moveFocus(1));
    kb.on('keydown-UP', () => this._moveFocus(-1));
    kb.on('keydown-ENTER', () => this.buttons[this._focusIndex]?.activate());
    kb.on('keydown-SPACE', () => this.buttons[this._focusIndex]?.activate());
    kb.on('keydown-LEFT', () => this._cycleVehicle(-1));
    kb.on('keydown-RIGHT', () => this._cycleVehicle(1));
  }

  _moveFocus(dir) {
    this.buttons[this._focusIndex]?.setFocused(false);
    this._focusIndex = (this._focusIndex + dir + this.buttons.length) % this.buttons.length;
    this.buttons[this._focusIndex]?.setFocused(true);
  }

  /** @param {string} mode */
  _startGame(mode) {
    const vehicleId = getVehicle(this.save.get().selectedVehicle).id;
    this.scene.start(SceneKeys.GAME, { mode, vehicleId });
  }
}
