# Fortfolio V2 — Cinematic 3D Rocket Portfolio

Next.js 14 App Router + React Three Fiber portfolio: scroll- and menu-driven rocket journey (launchpad → ascent → Earth → moon). Single Zustand `rocketProgress` (0–1) drives rocket, camera, fog, stars, and UI.

## How to run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production:

```bash
npm run build
npm run start
```

## Where to change models

- **Rocket** — Edit `ROCKET_BODY_PATH` and `ROCKET_REAR_PATH` in `canvas/Rocket.jsx` (comment: `// MODEL PATH HERE`). Place `rocket-body.glb` and `rocket-rear.glb` in `public/models/`. If files are missing, the app uses a procedural fallback (`canvas/SimpleRocket.jsx`).
- **Environment** (Earth/Sun/Moon) — Procedural in `canvas/Environment.jsx`. Replace with `useGLTF('/models/...')` if you want custom meshes.

## Where to edit user data

Edit **`data/userData.js`** (comment: `// USER DATA HERE`):

- `fullName`, `displayName`, `tagline`
- `phone`, `email`
- `socials`: `{ label, handle, url }` (e.g. Facebook, Instagram, GitHub)
- `skills`: array of strings
- `projects`: `{ title, description, link, highlight? }`
- `about`: short bio string

All in-world UI (Home, Skills, Projects, About, Contact) reads from this file.

## Audio

Place files in **`public/audio/`** and set paths where you see `// AUDIO PATH HERE`:

- `components/AudioToggle.jsx` — ambient/space track (e.g. `space.mp3`)
- `audio/useAudio.js` — launch, engine, stage, space (optional; wire to Web Audio API if needed)

Mute toggle and mobile tap-to-unlock are in `AudioToggle.jsx`.

## Project layout

- `app/` — Next.js layout, page, globals
- `components/` — Scene, Menu, ScrollDriver, LoadingScreen, WebGLFallback, AudioToggle
- `canvas/` — Experience, Rocket, SimpleRocket, Smoke, Environment, Lights, WorldUI
- `store/store.js` — Zustand: `rocketProgress`, `rocketY`, setters
- `animations/scrollTimeline.js` — GSAP ScrollTrigger + `goToSection( section, setRocketProgress, scrollContainer )`
- `data/userData.js` — Single source for portfolio copy
- `audio/` — useAudio progress gains (optional)

## Tech stack

- Next.js 14 (App Router), React 18, React Three Fiber, Drei, GSAP + ScrollTrigger, Zustand, TailwindCSS, Web Audio API

## License

MIT. Respect licenses of any 3D or audio assets you use.
