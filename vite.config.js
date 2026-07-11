import { defineConfig } from 'vite';

// GitHub Pages serves project sites from /<repo-name>/. Override with
// BASE_PATH at build time (the deploy workflow sets it automatically).
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          // Phaser is large and stable — split it so game code can be
          // cached separately from the engine bundle.
          phaser: ['phaser'],
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    open: false,
  },
  preview: {
    port: 4173,
  },
});
