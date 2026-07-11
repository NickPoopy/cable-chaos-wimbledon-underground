import { CollectableType, ObstacleType } from '../config/constants.js';

/**
 * Generates every sprite the game needs at runtime using Phaser's Graphics API.
 *
 * Procedural textures keep the repository fully static and dependency-free —
 * there are no binary art assets to source, license, or optimise — while still
 * giving each entity a distinct, on-theme silhouette. Textures are generated
 * once in the preload/boot phase and cached in Phaser's TextureManager by key.
 */
export const TextureKeys = Object.freeze({
  buggy: 'tex-buggy',
  particle: 'tex-particle',
  tunnelTile: 'tex-tunnel-tile',
  cableTray: 'tex-cable-tray',
  warningLight: 'tex-warning-light',
  collectable: (type) => `tex-col-${type}`,
  obstacle: (type) => `tex-obs-${type}`,
});

/**
 * @param {Phaser.Scene} scene
 */
export function generateTextures(scene) {
  generateBuggy(scene);
  generateParticle(scene);
  generateTunnelTile(scene);
  generateCableTray(scene);
  generateWarningLight(scene);
  for (const type of Object.values(CollectableType)) generateCollectable(scene, type);
  for (const type of Object.values(ObstacleType)) generateObstacle(scene, type);
}

/**
 * Run a draw routine on a throwaway Graphics object and bake it to a texture.
 * @param {Phaser.Scene} scene
 * @param {string} key
 * @param {number} w
 * @param {number} h
 * @param {(g: Phaser.GameObjects.Graphics) => void} draw
 */
function bake(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function generateBuggy(scene) {
  bake(scene, TextureKeys.buggy, 44, 64, (g) => {
    // Chassis
    g.fillStyle(0x2b3a4a, 1);
    g.fillRoundedRect(6, 6, 32, 52, 6);
    // Accent stripe
    g.fillStyle(0x35e07f, 1);
    g.fillRect(6, 24, 32, 6);
    // Cabin / cable reel
    g.fillStyle(0x9fe8c0, 1);
    g.fillCircle(22, 18, 7);
    // Wheels
    g.fillStyle(0x11161d, 1);
    g.fillRoundedRect(0, 10, 8, 16, 3);
    g.fillRoundedRect(36, 10, 8, 16, 3);
    g.fillRoundedRect(0, 40, 8, 16, 3);
    g.fillRoundedRect(36, 40, 8, 16, 3);
    // Headlight glow
    g.fillStyle(0xfff2a8, 0.9);
    g.fillTriangle(14, 6, 30, 6, 22, -2);
  });
}

function generateParticle(scene) {
  bake(scene, TextureKeys.particle, 8, 8, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
  });
}

function generateTunnelTile(scene) {
  bake(scene, TextureKeys.tunnelTile, 64, 64, (g) => {
    g.fillStyle(0x141b24, 1);
    g.fillRect(0, 0, 64, 64);
    g.lineStyle(2, 0x1e2a36, 1);
    g.strokeRect(1, 1, 62, 62);
    // Concrete speckle
    g.fillStyle(0x1b242e, 1);
    g.fillRect(10, 12, 4, 4);
    g.fillRect(44, 30, 3, 3);
    g.fillRect(26, 50, 5, 2);
  });
}

function generateCableTray(scene) {
  bake(scene, TextureKeys.cableTray, 40, 64, (g) => {
    g.fillStyle(0x0d1319, 1);
    g.fillRect(0, 0, 40, 64);
    // Bundled fibres
    const colors = [0xff8c42, 0x35e07f, 0x4aa3ff, 0xffd23f];
    for (let i = 0; i < 4; i++) {
      g.fillStyle(colors[i], 0.9);
      g.fillRect(6 + i * 8, 0, 4, 64);
    }
  });
}

function generateWarningLight(scene) {
  bake(scene, TextureKeys.warningLight, 24, 24, (g) => {
    g.fillStyle(0xff5a3c, 1);
    g.fillCircle(12, 12, 8);
    g.fillStyle(0xffd0c4, 0.8);
    g.fillCircle(12, 12, 3);
  });
}

/** @param {Phaser.Scene} scene @param {string} type */
function generateCollectable(scene, type) {
  const key = TextureKeys.collectable(type);
  bake(scene, key, 28, 28, (g) => {
    switch (type) {
      case CollectableType.FIBRE:
        g.fillStyle(0x35e07f, 1);
        g.fillCircle(14, 14, 10);
        g.fillStyle(0x0a0e14, 1);
        g.fillCircle(14, 14, 4);
        break;
      case CollectableType.BNC:
        g.fillStyle(0xffd23f, 1);
        g.fillCircle(14, 14, 10);
        g.lineStyle(3, 0x0a0e14, 1);
        g.strokeCircle(14, 14, 6);
        break;
      case CollectableType.GENLOCK:
        g.fillStyle(0x4aa3ff, 1);
        g.fillRoundedRect(3, 3, 22, 22, 4);
        g.fillStyle(0xffffff, 0.9);
        g.fillTriangle(9, 20, 14, 6, 19, 20);
        break;
      case CollectableType.BATTERY:
        g.fillStyle(0x9be15d, 1);
        g.fillRoundedRect(6, 3, 16, 22, 3);
        g.fillStyle(0x0a0e14, 1);
        g.fillRect(11, 8, 6, 3);
        g.fillRect(11, 15, 6, 3);
        break;
      case CollectableType.TURBO:
        g.fillStyle(0xff8c42, 1);
        g.fillCircle(14, 14, 10);
        g.fillStyle(0xfff2a8, 1);
        g.fillTriangle(10, 20, 18, 20, 12, 6);
        break;
      default:
        g.fillStyle(0xcccccc, 1);
        g.fillCircle(14, 14, 10);
    }
  });
}

/** @param {Phaser.Scene} scene @param {string} type */
function generateObstacle(scene, type) {
  const key = TextureKeys.obstacle(type);
  bake(scene, key, 48, 48, (g) => {
    switch (type) {
      case ObstacleType.CABLE_DRUM:
        g.fillStyle(0x5a3a22, 1);
        g.fillCircle(24, 24, 20);
        g.lineStyle(3, 0x2b1c10, 1);
        g.strokeCircle(24, 24, 20);
        g.strokeCircle(24, 24, 10);
        break;
      case ObstacleType.EQUIPMENT_CASE:
        g.fillStyle(0x2b3a4a, 1);
        g.fillRoundedRect(4, 8, 40, 32, 4);
        g.fillStyle(0xffd23f, 1);
        g.fillRect(4, 22, 40, 3);
        g.fillStyle(0x11161d, 1);
        g.fillRect(18, 4, 12, 5);
        break;
      case ObstacleType.RACK_UNIT:
        g.fillStyle(0x11161d, 1);
        g.fillRoundedRect(6, 2, 36, 44, 3);
        g.fillStyle(0x35e07f, 1);
        for (let i = 0; i < 5; i++) g.fillRect(10, 6 + i * 8, 28, 4);
        break;
      case ObstacleType.PUDDLE:
        g.fillStyle(0x1f3a4d, 0.75);
        g.fillEllipse(24, 30, 44, 24);
        g.fillStyle(0x4aa3ff, 0.4);
        g.fillEllipse(20, 26, 18, 8);
        break;
      default:
        g.fillStyle(0x888888, 1);
        g.fillRect(8, 8, 32, 32);
    }
  });
}
