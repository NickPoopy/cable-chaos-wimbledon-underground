/**
 * Unlockable vehicle roster. Each vehicle scales the base {@link BuggyConfig}
 * handling stats and defines how it is unlocked. Data-only so the garage UI and
 * unlock logic read from one source of truth.
 */
export const Vehicles = Object.freeze([
  {
    id: 'scout',
    name: 'OB Scout',
    description: 'The reliable outside-broadcast runabout. Balanced all-rounder.',
    tint: 0x35e07f,
    stats: { speed: 1.0, accel: 1.0, handling: 1.0 },
    unlock: { type: 'default' },
  },
  {
    id: 'sprinter',
    name: 'Fibre Sprinter',
    description: 'Low-latency and quick off the mark, but twitchy to steer.',
    tint: 0x4aa3ff,
    stats: { speed: 1.15, accel: 1.2, handling: 0.85 },
    unlock: { type: 'score', value: 5000, label: 'Score 5,000 in a single run' },
  },
  {
    id: 'hauler',
    name: 'Cable Hauler',
    description: 'Heavy and stable — shrugs off puddles, slow to turn.',
    tint: 0xffd23f,
    stats: { speed: 0.9, accel: 0.85, handling: 1.2 },
    unlock: { type: 'runs', value: 10, label: 'Complete 10 runs' },
  },
  {
    id: 'phantom',
    name: 'Genlock Phantom',
    description: 'Prototype build. Blistering top speed for veterans only.',
    tint: 0xff8c42,
    stats: { speed: 1.3, accel: 1.1, handling: 1.05 },
    unlock: { type: 'score', value: 15000, label: 'Score 15,000 in a single run' },
  },
]);

/** @param {string} id @returns {(typeof Vehicles)[number]} */
export function getVehicle(id) {
  return Vehicles.find((v) => v.id === id) ?? Vehicles[0];
}

/**
 * Compute which vehicles should be unlocked given player progress.
 * @param {{ highScore: number, totalRuns: number }} progress
 * @returns {string[]} vehicle ids that qualify for unlock
 */
export function qualifyingUnlocks({ highScore, totalRuns }) {
  return Vehicles.filter((v) => {
    switch (v.unlock.type) {
      case 'default':
        return true;
      case 'score':
        return highScore >= (v.unlock.value ?? Infinity);
      case 'runs':
        return totalRuns >= (v.unlock.value ?? Infinity);
      default:
        return false;
    }
  }).map((v) => v.id);
}
