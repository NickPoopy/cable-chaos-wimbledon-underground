import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      // Coverage targets the framework-agnostic logic that decides run outcomes.
      // Phaser-binding modules (scenes, entities, ui, TextureFactory,
      // InputController) are verified via build + manual QA and are excluded so
      // the thresholds measure the code the unit suite is responsible for.
      include: [
        'src/utils/**/*.js',
        'src/core/EventBus.js',
        'src/core/SaveManager.js',
        'src/core/AudioManager.js',
        'src/systems/ScoreSystem.js',
        'src/systems/LevelGenerator.js',
        'src/config/balance.js',
        'src/config/vehicles.js',
        'src/config/constants.js',
      ],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 80,
        statements: 85,
      },
    },
  },
});
