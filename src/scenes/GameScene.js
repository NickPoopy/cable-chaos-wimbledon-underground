import Phaser from 'phaser';
import {
  SceneKeys,
  GAME_WIDTH,
  GAME_HEIGHT,
  GameMode,
  Events,
  CollectableType,
} from '../config/constants.js';
import { Buggy } from '../entities/Buggy.js';
import { Collectable } from '../entities/Collectable.js';
import { Obstacle } from '../entities/Obstacle.js';
import { InputController } from '../systems/InputController.js';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { LevelGenerator } from '../systems/LevelGenerator.js';
import { TextureKeys } from '../core/TextureFactory.js';
import {
  difficultyAt,
  ModeConfig,
  ObstacleConfig,
  PowerUpConfig,
  BoostConfig,
} from '../config/balance.js';
import { Rng } from '../utils/rng.js';
import { clamp } from '../utils/math.js';

const PLAY_LEFT = 90;
const PLAY_RIGHT = GAME_WIDTH - 90;
const SPAWN_MARGIN = 60;

/**
 * The core gameplay scene: a vertically-scrolling tunnel run.
 *
 * The world scrolls downward past a fixed-camera buggy. Scroll speed is the sum
 * of a difficulty baseline and the buggy's own forward speed, so accelerating
 * genuinely makes the run faster and riskier. Obstacles and collectables are
 * pooled and recycled. Scoring, input and spawning are delegated to dedicated
 * systems; this scene only orchestrates them and resolves collisions.
 */
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKeys.GAME });
  }

  /** @param {{ mode: string, vehicleId: string }} data */
  init(data) {
    this.mode = data.mode ?? GameMode.ENDLESS;
    this.vehicleId = data.vehicleId ?? 'scout';
    this.modeConfig = ModeConfig[this.mode] ?? ModeConfig[GameMode.ENDLESS];
    this.events_ = this.registry.get('events');
    this.save = this.registry.get('save');

    this.elapsed = 0;
    this.timeRemaining = this.modeConfig.levelDurationSeconds;
    this.isRunning = true;
    this.dayId = new Date().toISOString().slice(0, 10);
  }

  create() {
    // Deterministic seed for daily mode; random otherwise.
    const seed = this.mode === GameMode.DAILY ? Rng.seedFromString(this.dayId) : Date.now() >>> 0;

    this.bg = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, TextureKeys.tunnelTile)
      .setOrigin(0)
      .setDepth(0);

    // Side cable trays as scrolling scenery.
    this.trayLeft = this.add
      .tileSprite(PLAY_LEFT - 40, 0, 40, GAME_HEIGHT, TextureKeys.cableTray)
      .setOrigin(0)
      .setDepth(1);
    this.trayRight = this.add
      .tileSprite(PLAY_RIGHT, 0, 40, GAME_HEIGHT, TextureKeys.cableTray)
      .setOrigin(0)
      .setDepth(1);

    this.generator = new LevelGenerator({ seed, laneCount: 5 });
    this.scoreSystem = new ScoreSystem(this.events_);
    /** @type {import('../core/AudioManager.js').AudioManager} */
    this.audio = this.registry.get('audio');
    this._reducedMotion = !!this.save.get().settings.reducedMotion;

    // Object pools.
    this.obstacles = this.physics.add.group({
      classType: Obstacle,
      runChildUpdate: false,
      maxSize: 60,
    });
    this.collectables = this.physics.add.group({
      classType: Collectable,
      runChildUpdate: false,
      maxSize: 40,
    });

    this.buggy = new Buggy(this, GAME_WIDTH / 2, GAME_HEIGHT - 90, this.vehicleId);
    this.physics.world.setBounds(PLAY_LEFT, 0, PLAY_RIGHT - PLAY_LEFT, GAME_HEIGHT);

    this.input_ = new InputController(this);

    this._particles = this.add.particles(0, 0, TextureKeys.particle, {
      speed: { min: 20, max: 80 },
      lifespan: 400,
      quantity: 0,
      scale: { start: 0.8, end: 0 },
      emitting: false,
      tint: 0x35e07f,
    });
    this._particles.setDepth(30);

    // Collisions.
    this.physics.add.overlap(this.buggy, this.collectables, this._onCollect, undefined, this);
    this.physics.add.overlap(this.buggy, this.obstacles, this._onHitObstacle, undefined, this);

    // HUD overlay.
    this.scene.launch(SceneKeys.HUD, {
      mode: this.mode,
      maxHealth: this.buggy.health,
      timeRemaining: this.timeRemaining,
      hasTimeLimit: this.modeConfig.hasTimeLimit,
    });

    this.events_.emit(Events.HEALTH_CHANGED, this.buggy.health);

    // Pause handling from HUD.
    this.events.on('shutdown', this._cleanup, this);
  }

  /**
   * @param {number} _time
   * @param {number} deltaMs
   */
  update(_time, deltaMs) {
    if (!this.isRunning) return;
    const dt = Math.min(deltaMs / 1000, 0.05); // clamp to avoid tunnelling on lag spikes
    this.elapsed += dt;

    const input = this.input_.update();
    if (input.pausePressed) {
      this._togglePause();
      return;
    }

    // Determine environmental slow (puddle) — reset each frame, set on overlap.
    const slowFactor = this._puddleSlow ?? 1;
    this._puddleSlow = 1;

    this.buggy.drive(input, dt, slowFactor);

    // Handle turbo boost pickups queued from collisions.
    if (input.boost && this.buggy.isBoosting) {
      this._emitBoostParticles();
    }

    // World scroll = difficulty baseline + player's forward contribution.
    const diff = difficultyAt(this.elapsed);
    const scrollSpeed = diff.scrollSpeed + this.buggy.forwardSpeed;
    const distance = scrollSpeed * dt;

    this._scrollWorld(distance);
    this._spawn(this.generator.advance(distance, this.elapsed), scrollSpeed);
    this._recycle();

    // Scoring: distance points scale with how fast we're actually moving.
    const speedFactor = clamp(scrollSpeed / 400, 0.4, 2);
    this.scoreSystem.update(dt, speedFactor);

    // Keep active pooled bodies moving downward at current scroll speed.
    this._syncScroll(scrollSpeed);

    // Timers / win-loss.
    this._tickTimers(dt);
  }

  _scrollWorld(distance) {
    this.bg.tilePositionY -= distance;
    this.trayLeft.tilePositionY -= distance;
    this.trayRight.tilePositionY -= distance;
  }

  _syncScroll(scrollSpeed) {
    this.obstacles.children.iterate((o) => {
      if (o && o.active) o.tick(scrollSpeed);
      return true;
    });
    this.collectables.children.iterate((c) => {
      if (c && c.active) c.tick(scrollSpeed);
      return true;
    });
  }

  /**
   * @param {import('../systems/LevelGenerator.js').Spawn[]} spawns
   */
  _spawn(spawns, scrollSpeed) {
    for (const s of spawns) {
      const x = this.generator.laneToX(s.lane, PLAY_LEFT, PLAY_RIGHT);
      const y = -SPAWN_MARGIN;
      if (s.kind === 'obstacle') {
        /** @type {Obstacle} */
        const obs = this.obstacles.get(x, y, s.type);
        if (obs) obs.spawn(x, y, s.type).tick(scrollSpeed);
      } else {
        /** @type {Collectable} */
        const col = this.collectables.get(x, y, s.type);
        if (col) col.spawn(x, y, s.type).tick(scrollSpeed);
      }
    }
  }

  _recycle() {
    const limit = GAME_HEIGHT + SPAWN_MARGIN;
    this.obstacles.children.iterate((o) => {
      if (o && o.active && o.y > limit) o.deactivate();
      return true;
    });
    this.collectables.children.iterate((c) => {
      if (c && c.active && c.y > limit) c.deactivate();
      return true;
    });
  }

  /**
   * @param {Buggy} _buggy
   * @param {Collectable} col
   */
  _onCollect(_buggy, col) {
    if (!col.active) return;
    const type = col.collectableType;
    this.scoreSystem.awardCollectable(type);
    this.events_.emit(Events.COLLECTABLE_PICKED, type);

    const power = PowerUpConfig[type];
    if (power) {
      switch (power.kind) {
        case 'multiplier':
          this.scoreSystem.bumpMultiplier(power.amount);
          break;
        case 'heal':
          this.buggy.heal(power.amount);
          this.events_.emit(Events.HEALTH_CHANGED, this.buggy.health);
          break;
        case 'boost':
          this.buggy.activateBoost(power.duration ?? BoostConfig.duration);
          this.events_.emit(Events.BUGGY_BOOSTED);
          break;
      }
      this.events_.emit(Events.POWERUP_ACTIVATED, { type, kind: power.kind });
      this.audio?.play(power.kind === 'boost' ? 'boost' : 'powerup');
    } else {
      // Plain score pickup: brighter cue for the high-value BNC.
      this.audio?.play(type === CollectableType.BNC ? 'bonus' : 'pickup');
    }

    this._popParticles(col.x, col.y, 0x35e07f, 10);
    col.deactivate();
  }

  /**
   * @param {Buggy} buggy
   * @param {Obstacle} obs
   */
  _onHitObstacle(buggy, obs) {
    if (!obs.active) return;
    if (obs.isSoft) {
      // Puddle: apply a temporary slow, don't consume the obstacle.
      this._puddleSlow = ObstacleConfig.puddleSlowFactor;
      return;
    }
    const damage = ObstacleConfig.damage[obs.obstacleType] ?? 1;
    const applied = buggy.damage(damage);
    if (applied) {
      this.events_.emit(Events.BUGGY_CRASHED, buggy.health);
      this.events_.emit(Events.HEALTH_CHANGED, buggy.health);
      if (!this._reducedMotion) {
        this.cameras.main.shake(150, 0.008);
        this.cameras.main.flash(120, 90, 20, 20);
      }
      this._popParticles(obs.x, obs.y, 0xff5a3c, 14);
      this.audio?.play('crash');
      obs.deactivate();
      if (buggy.health <= 0) this._endRun();
    }
  }

  _tickTimers(dt) {
    if (this.modeConfig.hasTimeLimit) {
      this.timeRemaining -= dt;
      this.events_.emit(Events.TIME_CHANGED, Math.max(0, this.timeRemaining));
      if (this.timeRemaining <= 0) {
        this.events_.emit(Events.LEVEL_COMPLETE);
        this._endRun();
      }
    } else {
      this.events_.emit(Events.TIME_CHANGED, this.elapsed);
    }
  }

  _emitBoostParticles() {
    this._particles.setPosition(this.buggy.x, this.buggy.y + 30);
    this._particles.setParticleTint(0xff8c42);
    this._particles.emitParticle(2);
  }

  _popParticles(x, y, tint, count) {
    this._particles.setPosition(x, y);
    this._particles.setParticleTint(tint);
    this._particles.emitParticle(count);
  }

  _togglePause() {
    if (this._ended) return;
    this.isRunning = false;
    this.physics.world.pause();
    // The update loop early-returns while paused; input events still fire, so
    // any key or pointer resumes. A short delay avoids the same Esc press
    // instantly resuming.
    this.time.delayedCall(200, () => {
      this.input.keyboard.once('keydown', () => this._resume());
      this.input.once('pointerdown', () => this._resume());
    });
    this._showPauseText();
  }

  _showPauseText() {
    this._pauseText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'PAUSED\n\nPress any key to resume', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '28px',
        color: '#35e07f',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(100)
      .setScrollFactor(0);
  }

  _resume() {
    if (this.isRunning || this._ended) return;
    this._pauseText?.destroy();
    this.physics.world.resume();
    this.isRunning = true;
  }

  _endRun() {
    if (!this.isRunning && this._ended) return;
    this._ended = true;
    this.isRunning = false;
    const score = this.scoreSystem.score;
    const { isHighScore } = this.save.recordRun({
      mode: this.mode,
      score,
      dayId: this.mode === GameMode.DAILY ? this.dayId : undefined,
    });
    this.events_.emit(Events.RUN_ENDED, { score, isHighScore });
    this.scene.stop(SceneKeys.HUD);
    this.scene.start(SceneKeys.GAME_OVER, {
      score,
      isHighScore,
      mode: this.mode,
      elapsed: this.elapsed,
    });
  }

  _cleanup() {
    this.input_?.destroy();
  }
}
