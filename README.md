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

## Task 3 Completed

Task 3 introduces the first real bird movement prototype. The placeholder bird now has simple vertical motion with gravity pulling it downward and flap controls on click, tap, and the spacebar pushing it upward.

This task still intentionally excludes pipes, score, collisions/game-over flow, restart flow, audio, microphone input, and final art assets.

## Task 4 Completed

Task 4 introduces the first pipe-flow prototype. Placeholder pipe pairs now spawn from the right, move left at a steady pace, vary their gap placement within safe bounds, and recycle cleanly after leaving the screen.

This task still intentionally excludes pipe collision, ground collision/game-over rules, scoring, restart flow, audio, microphone input, and final art assets.

## Task 5 Completed

Task 5 completes the first fully playable placeholder loop. The bird now loses on pipe collision or when hitting the ground, the top boundary clamps cleanly, score increases when pipe pairs are passed, and a minimal in-scene game-over overlay allows restart with Space or click/tap.

Best score now persists in `localStorage`, so it survives restart and page refresh while the visuals remain intentionally placeholder-only.

## Task 6 Completed

Task 6 polishes the feel of the existing placeholder loop without changing the overall architecture. The run now opens in a lightweight idle state with a clear start prompt, the bird tilts with its movement, the HUD is easier to read, and the game-over presentation lands more clearly with simple visual feedback.

This task still intentionally keeps visuals placeholder-only and does not add audio, microphone input, new content systems, or deployment setup.

## Likely Task 7

Task 7 will likely focus on replacing placeholder shapes with the first real art assets, though deployment preparation could also be a reasonable next step once the presentation baseline is in place.
