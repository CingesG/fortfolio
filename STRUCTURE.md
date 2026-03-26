# Folder structure

Цэгцтэй бүтэц — Next.js App Router + 3D portfolio.

```
fortfolio-V2/
├── app/                    # Next.js: routes, layout, global CSS
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx
├── lib/                    # Shared logic & data (import: @/store/*, @/constants/*, …)
│   ├── store/              # Zustand store, useScrollStore
│   ├── constants/          # sections (progress bands, contact, code panel)
│   ├── data/               # userData (contact, skills, projects)
│   ├── animations/         # scroll timeline, goToSection
│   └── audio/              # AudioManager, useAudio
├── canvas/                 # 3D / WebGL (Experience, WorldUI, Rocket, Starfield, …)
├── components/             # React UI (Menu, ScrollDriver, ContactOverlay, Scene, …)
├── public/                 # Static: audio, models
├── _legacy-src/            # Хуучин Vite бүтэц (ашиглагдаагүй)
└── jsconfig.json           # Paths: @/ → root, @/store/* → lib/store/*
```

## Import paths

- `@/components/...` — UI components
- `@/canvas/...` — 3D components
- `@/store/store`, `@/store/useScrollStore` — state
- `@/constants/sections` — section thresholds
- `@/data/userData` — portfolio content
- `@/animations/scrollTimeline` — scroll + goToSection
- `@/audio/AudioManager` — audio
