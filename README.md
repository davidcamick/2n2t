# 2n2t — The Game

A cartoony, flash-game-style browser game about two `n`'s and two `t`'s destined to spell **Bennett**.

Built with **React + Vite + GSAP + Matter.js**. No backend, no assets required — all art is SVG/canvas and all sound is synthesized via WebAudio.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # preview prod build
```

## Deploy to Cloudflare Pages

1. Push this repo to GitHub.
2. In Cloudflare Pages: **Create a project → Connect to Git → pick the repo**.
3. Framework preset: **Vite** (or just set manually):
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node version: 18+

That's it. Every push to `main` redeploys automatically.

## Controls

- **WASD** or arrows to move (top-down games)
- **A / D** move, **W / Space** jump (platformer)
- **Click & drag** the slingshot

## Story

Two `n`'s and two `t`'s, separated at birth, grow up making do with tiny words (`not`, `two`, `tilt`). At twenty, one of them sets out on a journey through past loves, a storm, and a long road home — to finally reunite and spell the name **Bennett**.
