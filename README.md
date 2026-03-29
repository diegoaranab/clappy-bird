# Clappy Bird

Minimal Phaser 3 browser game scaffold for a future microphone-controlled "Clappy Bird" project.

## Stack

- Phaser 3
- TypeScript
- Vite

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm

## Install

```bash
npm install
```

## Run in Development

```bash
npm run dev
```

## Build for Production

```bash
npm run build
```

## Preview the Production Build

```bash
npm run preview
```

## Browser Smoke Tests

Install the Playwright browser once for this machine:

```bash
npx playwright install chromium
```

If this WSL environment is missing Linux browser libraries and you do not have `sudo`, run the local fallback setup once:

```bash
npm run test:e2e:setup
```

Run the browser smoke test:

```bash
npm run test:e2e
```

## Task 1 Completed

Task 1 sets up a minimal Phaser 3 + TypeScript + Vite project using the official Phaser Vite TypeScript template as the baseline. The starter app opens a Phaser canvas and shows a simple blank scene with:

- `Clappy Bird`
- `Task 1 scaffold ready`

This task intentionally does not include gameplay, controls, microphone input, clap detection, score, pipes, collisions, assets, unlockables, deployment, or CI/CD setup.

The Vite `base` setting is intentionally left at its default for now. A later GitHub Pages task can set it to `/clappy-bird/` when deployment is configured.

## Likely Task 2

Task 2 will likely add the first real game foundation, such as a clearer scene structure, placeholder game state, or an initial player/bird setup.

## Task 2 Completed

Task 2 establishes the first static game board foundation with placeholder visuals only. The app now hands off from `BootScene` into a `GameScene` that shows a simple sky, a ground strip, and a placeholder bird shape where gameplay will eventually happen.

This task still intentionally excludes gameplay logic, physics, controls, pipes, score, collisions, assets, audio, microphone input, and restart flow.

## Likely Task 3

Task 3 will likely introduce the first bird movement, including an initial flap or movement control foundation.
