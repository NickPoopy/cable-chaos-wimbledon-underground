# Deployment Guide

The game is a fully static site and deploys to **GitHub Pages** via GitHub
Actions.

## How it works

1. On push to `main`, `.github/workflows/deploy.yml` runs.
2. It installs deps, runs the quality gate, and builds with the correct base path.
3. GitHub Pages serves project sites from `/<repo-name>/`, so the workflow sets
   `BASE_PATH=/<repo-name>/` at build time. `vite.config.js` reads it via
   `process.env.BASE_PATH`.
4. The `dist/` output is uploaded and published to the `github-pages` environment.

## One-time repository setup

1. Push this repository to GitHub.
2. In **Settings → Pages**, set **Source = GitHub Actions**.
3. (Optional) Add a custom domain; drop a `CNAME` file into `public/`.

## Local production preview

```bash
npm run build
npm run preview        # serves dist/ at http://localhost:4173
```

To reproduce the Pages base path locally:

```bash
BASE_PATH=/cable-chaos-wimbledon-underground/ npm run build
```

## Deploying elsewhere

Any static host works (Netlify, Vercel static, S3, Cloudflare Pages, plain
Nginx). Build with `BASE_PATH=/` (the default) and serve `dist/`. There is no
server-side component.

## Rollback

Re-run a previous successful `deploy` workflow, or revert the offending commit
on `main` — the next push redeploys.
