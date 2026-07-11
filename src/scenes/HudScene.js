import Phaser from 'phaser';
import { SceneKeys, GAME_WIDTH, Events } from '../config/constants.js';
import { formatTime } from '../utils/math.js';

/**
 * Transparent overlay scene that renders the live HUD (score, multiplier,
 * health, time). It is fully event-driven: it subscribes to the shared event
 * bus and never reaches into gameplay state directly, keeping presentation and
 * simulation decoupled.
 */
export class HudScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.HUD });
  }

  /** @param {{ mode: string, maxHealth: number, timeRemaining: number, hasTimeLimit: boolean }} data */
  init(data) {
    this.mode = data.mode;
    this.maxHealth = data.maxHealth;
    this.hasTimeLimit = data.hasTimeLimit;
    this.timeValue = data.timeRemaining;
    this.events_ = this.registry.get('events');
  }

  create() {
    const style = { fontFamily: 'Segoe UI, sans-serif', color: '#eafff2' };

    this.scoreText = this.add.text(20, 16, 'SCORE 0', {
      ...style,
      fontSize: '22px',
      fontStyle: 'bold',
    });
    this.multiplierText = this.add
      .text(20, 46, '', { ...style, fontSize: '16px', color: '#ffd23f', fontStyle: 'bold' })
      .setText('');

    this.timeText = this.add
      .text(GAME_WIDTH - 20, 16, '', { ...style, fontSize: '22px', fontStyle: 'bold' })
      .setOrigin(1, 0);

    this._hearts = [];
    for (let i = 0; i < this.maxHealth; i++) {
      const heart = this.add.text(GAME_WIDTH - 24 - i * 26, 48, '♥', {
        ...style,
        fontSize: '22px',
        color: '#35e07f',
      });
      heart.setOrigin(1, 0);
      this._hearts.push(heart);
    }

    this._boostBanner = this.add
      .text(GAME_WIDTH / 2, 30, '', {
        ...style,
        fontSize: '18px',
        color: '#ff8c42',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this._subscribe();
    this._renderTime();

    this.events.once('shutdown', this._unsubscribe, this);
  }

  _subscribe() {
    this._offs = [
      this.events_.on(Events.SCORE_CHANGED, (score) =>
        this.scoreText.setText(`SCORE ${score.toLocaleString()}`),
      ),
      this.events_.on(Events.MULTIPLIER_CHANGED, (m) =>
        this.multiplierText.setText(m > 1 ? `×${m} MULTIPLIER` : ''),
      ),
      this.events_.on(Events.HEALTH_CHANGED, (h) => this._renderHealth(h)),
      this.events_.on(Events.TIME_CHANGED, (t) => {
        this.timeValue = t;
        this._renderTime();
      }),
      this.events_.on(Events.POWERUP_ACTIVATED, ({ kind }) => this._flashBanner(kind)),
    ];
  }

  _unsubscribe() {
    this._offs?.forEach((off) => off());
  }

  _renderHealth(health) {
    this._hearts.forEach((heart, i) => {
      heart.setColor(i < health ? '#35e07f' : '#33413a');
    });
  }

  _renderTime() {
    if (this.hasTimeLimit) {
      const low = this.timeValue <= 10;
      this.timeText
        .setColor(low ? '#ff5a3c' : '#eafff2')
        .setText(`⏱ ${formatTime(this.timeValue)}`);
    } else {
      this.timeText.setText(formatTime(this.timeValue));
    }
  }

  _flashBanner(kind) {
    const labels = { boost: 'TURBO!', multiplier: 'GENLOCK ×', heal: 'REPAIRED' };
    this._boostBanner.setText(labels[kind] ?? '');
    this.tweens.killTweensOf(this._boostBanner);
    this._boostBanner.setAlpha(1);
    this.tweens.add({ targets: this._boostBanner, alpha: 0, duration: 900, delay: 300 });
  }
}
