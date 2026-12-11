# Sirenix

A single-page, interactive product demo for a low-cost hidden camera detector. The site presents the problem, compares detection methods, simulates a room sweep with optical / Wi-Fi / RF evidence, documents a hardware block diagram, itemises the bill of materials, and states the limits of the approach.

Built with Vite, React, TypeScript, Tailwind CSS and Framer Motion. The simulator is written from scratch; it uses Canvas and SVG, with no simulation or charting libraries.

## Run locally

```sh
npm install
npm run dev
```

Vite prints a local URL, normally `http://localhost:5173`.

## Build

```sh
npm run build
npm run preview
```

`npm run build` runs `tsc -b` first, then produces a static `dist/` folder. `npm run typecheck` runs TypeScript without a production build.

## Deploy

The output is fully static, so `dist/` can be deployed as-is.

**Vercel**

1. Import the repository.
2. Framework preset: Vite.
3. Build command: `npm run build`.
4. Output directory: `dist`.

**Netlify**

1. Build command: `npm run build`.
2. Publish directory: `dist`.

No environment variables, server functions or external APIs are required.

## Structure

```
src/
  components/        Nav, hero, device render, cursor, atmosphere, primitives
  sections/          Problem, comparison, methods, simulator, hardware, BOM, limits, team
  sim/
    engine.ts        Pure telemetry and fusion model (no React)
    scene.ts         Room geometry, furniture, concealment spots, defaults
    geometry.ts      Distance, bearing and line-of-sight helpers
    useSimulation.ts Typed React state, timers, logs, weights and controls
    useRiskAudio.ts  Optional WebAudio proximity beeper, muted by default
    panels/          Canvas / SVG telemetry panels and the floor plan
  index.css          Design tokens, type utilities and technical primitives
```

## Simulator notes

- The camera is selected from five concealment points by a numeric seed. Its position is never shown until **Mark location** is pressed.
- The detector can be dragged, moved with WASD / arrow keys (Shift for coarse steps), or moved by touch.
- Optical response depends on distance, lens cone angle, line of sight and room lighting. It is the only channel that can detect a local-recording camera.
- Wi-Fi rows are simulated from packet-rate and RSSI behaviour; one anomalous MAC appears only for radio camera profiles.
- RF is an optional module. When it is off, its slider is disabled and fusion re-normalises across the remaining channels.
- Fusion weights always total 100%. The gauge reports SAFE (< 35), SUSPICIOUS (35–67) or HIGH RISK (≥ 68).
- Animation loops pause when the document is hidden or the relevant panel is off-screen. Audio starts muted and requires a user action.
- The simulation is illustrative, not a calibrated instrument. It simplifies multipath, antenna patterns, reflectivity and camera firmware behaviour.

## Responsible use

Use a detector only on devices and networks you own or are explicitly authorised to inspect. Scanning other people's systems is illegal. This repository is a design and engineering demo; it does not claim to detect every camera or guarantee privacy.

## Credits

- Typefaces: Geist and Geist Mono via Fontsource (self-hosted, no CDN).
- All diagrams, marks and simulations are inline SVG or Canvas drawn for this project.
