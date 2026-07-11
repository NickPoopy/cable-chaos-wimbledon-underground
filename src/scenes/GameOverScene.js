import Phaser from 'phaser';
import { SceneKeys, GAME_WIDTH, GAME_HEIGHT, GameMode } from '../config/constants.js';
import { Button } from '../ui/Button.js';
import { TextureKeys } from '../core/TextureFactory.js';
import { formatTime } from '../utils/math.js';
import { qualifyingUnlocks, getVehicle } from '../config/vehicles.js';

/**
 * End-of-run summary. Shows the score, whether it's a personal best, any newly
 * unlocked vehicles, and offers replay / menu actions.
 */
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.GAME_OVER });
  }

  /** @param {{ score: number, isHighScore: boolean, mode: string, elapsed: number }} data */
  init(data) {
    this.result = data;
    this.save = this.registry.get('save');
  }

  create() {
    this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, TextureKeys.tunnelTile)
      .setOrigin(0)
      .setAlpha(0.5);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0a0e14, 0.55).setOrigin(0);

    const cx = GAME_WIDTH / 2;
    const complete = this.result.mode !== GameMode.ENDLESS && this.result.score > 0;

    this.add
      .text(cx, 90, complete ? 'NETWORK RECONNECTED' : 'CONNECTION LOST', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '40px',
        color: complete ? '#35e07f' : '#ff5a3c',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 150, `Score  ${this.result.score.toLocaleString()}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '30px',
        color: '#eafff2',
      })
      .setOrigin(0.5);

    if (this.result.isHighScore) {
      const badge = this.add
        .text(cx, 190, '★ NEW PERSONAL BEST ★', {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '18px',
          color: '#ffd23f',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      this.tweens.add({ targets: badge, scale: 1.12, yoyo: true, repeat: -1, duration: 700 });
    }

    this.add
      .text(cx, 224, `Time survived: ${formatTime(this.result.elapsed)}`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#9fe8c0',
      })
      .setOrigin(0.5);

    this._showUnlocks(cx);

    new Button(this, cx, GAME_HEIGHT - 120, {
      label: 'Race Again',
      width: 240,
      onClick: () =>
        this.scene.start(SceneKeys.GAME, {
          mode: this.result.mode,
          vehicleId: getVehicle(this.save.get().selectedVehicle).id,
        }),
    });
    new Button(this, cx, GAME_HEIGHT - 62, {
      label: 'Main Menu',
      width: 240,
      onClick: () => this.scene.start(SceneKeys.MENU),
    });

    this.input.keyboard.once('keydown-ENTER', () =>
      this.scene.start(SceneKeys.GAME, {
        mode: this.result.mode,
        vehicleId: getVehicle(this.save.get().selectedVehicle).id,
      }),
    );
  }

  _showUnlocks(cx) {
    const data = this.save.get();
    const shouldHave = qualifyingUnlocks(data);
    const newly = shouldHave.filter((id) => !data.unlockedVehicles.includes(id));
    newly.forEach((id) => this.save.unlockVehicle(id));

    if (newly.length > 0) {
      const names = newly.map((id) => getVehicle(id).name).join(', ');
      this.add
        .text(cx, 262, `🔓 Unlocked: ${names}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '15px',
          color: '#4aa3ff',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
    }
  }
}
