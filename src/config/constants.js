/**
 * Global, framework-agnostic constants.
 *
 * Kept free of Phaser imports so it can be unit-tested and reused anywhere.
 * Tuning values live in {@link module:config/gameConfig} instead — this file
 * holds identifiers and invariants that code branches on.
 */

/** Logical design resolution. The canvas scales to fit while preserving this. */
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

/** Scene keys — referenced by the scene manager and cross-scene launches. */
export const SceneKeys = Object.freeze({
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  MENU: 'MenuScene',
  SETTINGS: 'SettingsScene',
  GAME: 'GameScene',
  HUD: 'HudScene',
  GAME_OVER: 'GameOverScene',
});

/** Game modes selectable from the menu. */
export const GameMode = Object.freeze({
  STORY: 'story',
  ENDLESS: 'endless',
  DAILY: 'daily',
});

/** Event names emitted on the global {@link module:core/EventBus}. */
export const Events = Object.freeze({
  SCORE_CHANGED: 'score:changed',
  MULTIPLIER_CHANGED: 'multiplier:changed',
  COLLECTABLE_PICKED: 'collectable:picked',
  POWERUP_ACTIVATED: 'powerup:activated',
  POWERUP_EXPIRED: 'powerup:expired',
  BUGGY_CRASHED: 'buggy:crashed',
  BUGGY_BOOSTED: 'buggy:boosted',
  LEVEL_COMPLETE: 'level:complete',
  RUN_ENDED: 'run:ended',
  TIME_CHANGED: 'time:changed',
  HEALTH_CHANGED: 'health:changed',
});

/** Collectable archetypes — subtle broadcast-engineering nods. */
export const CollectableType = Object.freeze({
  /** Fibre patch — core score pickup. */
  FIBRE: 'fibre',
  /** BNC connector — bonus score. */
  BNC: 'bnc',
  /** Genlock signal — activates a temporary score multiplier. */
  GENLOCK: 'genlock',
  /** Spare battery — restores health. */
  BATTERY: 'battery',
  /** Turbo capacitor — speed boost power-up. */
  TURBO: 'turbo',
});

/** Obstacle archetypes drawn from the tunnel environment. */
export const ObstacleType = Object.freeze({
  CABLE_DRUM: 'cableDrum',
  EQUIPMENT_CASE: 'equipmentCase',
  RACK_UNIT: 'rackUnit',
  PUDDLE: 'puddle',
});

/** localStorage key namespace. Bump the suffix to invalidate old saves. */
export const SAVE_KEY = 'cablechaos.save.v1';

/** Schema version stored inside the save blob for forward migrations. */
export const SAVE_VERSION = 1;
