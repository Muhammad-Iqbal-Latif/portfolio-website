<div align="center">

# The Blue Serpent — Offensive Security Portfolio

**Interactive 3D WebGL portfolio website of Muhammad Iqbal Latif**  
*Final-year B.S. Cyber Security candidate · CRTA-certified Red-Team Operator · Builder of DeepGuard*

[![Live Demo](https://img.shields.io/badge/Live_Site-blueserpent.vercel.app-F3681E?style=flat-square&logo=vercel&logoColor=white)](https://blueserpent.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F%20v9-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)

**[Visit Live Portfolio → blueserpent.vercel.app](https://blueserpent.vercel.app)**

<br />

[![The Blue Serpent Portfolio Hero Preview](docs/media/preview-hero.png)](https://blueserpent.vercel.app)

</div>

---

## Live Walkthrough & Visual Showcase

The entire site runs along a single continuous 3D camera spline through **8 chapters**, guided by a custom GLSL-shaded blue serpent with real-time packet pulses, extruded 3D Fraunces headlines, and velocity-reactive post-processing.

### 1. Hero Ignition → Operator Profile → Field Experience (3D Lattice Breach)
> Extruded 3D typography, tactical perimeter grid, and a fractured blast lattice with 170 instanced shards surrounding the serpent.

![Hero, Profile, and Field Experience 3D Walkthrough](docs/media/demo-hero-experience.gif)

### 2. DeepGuard (3D Dependency Graph) → Selected Builds → 24-Node 3D Arsenal
> Interactive scroll-driven npm attack-chain graph lighting up DeepGuard's 6 core capabilities, followed by a particle storm and a 24-node Vogel-disc 3D skill constellation.

![DeepGuard, Builds, and 3D Arsenal Walkthrough](docs/media/demo-deepguard-arsenal.gif)

### 3. Dark → Sand Theme Transition (Record & Orbital Rings) → Contact (Coiled Serpent)
> Smooth world lighting shift from Ink Void (`#060D14`) to Warm Sand (`#F4EBDA`) across career milestones, closing with the coiled serpent above direct contact channels.

![Record Theme Transition and Contact Walkthrough](docs/media/demo-record-contact.gif)

---

## Highlights & Architecture

- **One Continuous 3D World:** Camera and serpent both traverse Catmull-Rom splines along `-Z` (`src/three/path.ts`), driven by **Lenis** smooth scrolling synchronized to a **GSAP ScrollTrigger** master scrub timeline.
- **Custom GLSL Serpent Shader (`src/three/Serpent.tsx`):** Procedural scale lattice, Fresnel rim lighting, tangerine traffic packets flowing toward the head, and 760 GPU flow particles riding along the curve.
- **Real Extruded 3D Typography (`src/three/Headline.tsx`):** Headlines are built from real `ExtrudeGeometry` glyphs generated from Fraunces (`scripts/make-typeface.mjs` → `src/three/data/fraunces.typeface.json`), staggered in and out per letter in 3D space.
- **Post-Processing Pipeline (`src/three/Experience.tsx`):** HDR Bloom, scroll-velocity-coupled Chromatic Aberration, and dynamic Vignette tuned to the dark/sand background transition.
- **Graceful Degradation & Accessibility:**
  - Automatically detects software rasterizers, missing WebGL, or low-end devices and falls back cleanly to an editorial **Lite (2D)** layout.
  - Sustained FPS watchdog drops DPR first, then falls back to Lite mode if frame rate remains low.
  - Full `prefers-reduced-motion` support and screen-reader-accessible DOM headings in every chapter.

### Chapter Map

| # | Chapter | 3D Setpiece | Theme |
| :-: | :--- | :--- | :--- |
| `01` | **Hero** | Tactical wireframe `Perimeter` + serpent ignition | Dark (`#060D14`) |
| `02` | **Profile** | Operator identity & academic credentials | Dark |
| `03` | **Experience** | Fractured `Breach` wall + 170 instanced blast shards | Dark |
| `04` | **DeepGuard** | 120-node 3D `DependencyGraph` + animated 6-stage attack chain | Dark |
| `05` | **Builds** | `ParticleStorm` + 4 featured engineering/security builds | Dark |
| `06` | **Arsenal** | 24-node 3D `SkillCluster` (Offensive · Defensive · Tools) | Dark |
| `07` | **Record** | Concentric 3D `RecordRings` + 6 milestone stages | Sand (`#F4EBDA`) |
| `08` | **Contact** | Coiled serpent finale + direct email & phone links | Dark |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | React 19, TypeScript 5.9, Vite 7 |
| **3D / WebGL** | Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `troika-three-text` |
| **Animation & Scroll** | GSAP (`ScrollTrigger`), Lenis |
| **State & Styling** | Zustand 5, Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Typography** | Fraunces (`@fontsource/fraunces`), JetBrains Mono (`@fontsource/jetbrains-mono`), Satoshi |
| **Bundling** | `vite-plugin-singlefile` (produces a self-contained `dist/index.html`) |

---

## Project Structure

```text
portfolio-website/
├── docs/
│   └── media/                      # README preview image & animated 3D GIFs
├── scripts/
│   └── make-typeface.mjs           # Converts Fraunces WOFF → Three.js typeface JSON
├── src/
│   ├── components/
│   │   ├── Chapter.tsx             # Sticky scroll-scrubbed chapter container
│   │   ├── Chapters.tsx            # All 8 chapter layouts (Hero → Contact)
│   │   ├── Cursor.tsx              # Custom hover-reactive cursor ring
│   │   ├── Loader.tsx              # Real asset/shader-compilation progress loader
│   │   └── Nav.tsx                 # Fixed top navigation with chapter indicator
│   ├── lib/
│   │   ├── content.ts              # Single source of truth for all portfolio text & data
│   │   ├── scrollTo.ts             # Lenis smooth-scroll helper
│   │   └── store.ts                # Zustand store + WebGL/device capability detection
│   ├── three/
│   │   ├── data/fraunces.typeface.json
│   │   ├── Experience.tsx          # R3F Canvas, demand frameloop, FPS watchdog, effects
│   │   ├── Serpent.tsx             # GLSL serpent tube, head, lights & flow particles
│   │   ├── Headline.tsx            # Extruded 3D chapter headlines
│   │   ├── CameraRig.tsx           # Camera spline driver + dark/sand lighting morph
│   │   ├── Grid.tsx                # Tactical perimeter grid
│   │   ├── Breach.tsx              # Fractured access-point wall + shards
│   │   ├── Graph.tsx               # DeepGuard 3D dependency graph
│   │   ├── Storm.tsx               # Particle storm backdrop
│   │   ├── Cluster.tsx             # 24-node 3D arsenal constellation
│   │   ├── Timeline.tsx            # Record orbital rings
│   │   ├── Dust.tsx                # Ambient floating dust field
│   │   ├── path.ts                 # Serpent & camera Catmull-Rom splines + FOV curve
│   │   ├── scroll.ts / master.ts   # Scroll state & chapter progress math
│   │   └── assets.ts / font.ts / materials.ts
│   ├── App.tsx
│   ├── index.css                   # Design tokens, dark/sand themes, 3D/lite modes
│   └── main.tsx
├── index.html                      # Document metadata, Open Graph, JSON-LD schema
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** `20+` (tested on Node 24)
- **npm** `10+`

### 1. Clone & Install
```bash
git clone https://github.com/Muhammad-Iqbal-Latif/portfolio-website.git
cd portfolio-website
npm install
```

### 2. Start the Local Dev Server
```bash
npm run dev
```
Open **http://localhost:5173/** in your browser.

### 3. Production Build & Local Preview
```bash
npm run build
npm run preview
```

### Useful Runtime URL Flags
- `http://localhost:5173/?lite` — Force the lightweight 2D editorial layout (no WebGL)
- `http://localhost:5173/?force3d` — Force 3D WebGL mode even on software rasterizers and disable automatic FPS-watchdog downgrade

---

## Customizing Content & Styling

1. **Edit portfolio copy, CV facts, projects, skills, and contact details:**  
   Update [`src/lib/content.ts`](src/lib/content.ts) — all 8 chapters pull their text and chapter lengths (`vh`) from this single file.
2. **Update SEO title, meta tags, canonical URL, and JSON-LD:**  
   Edit [`index.html`](index.html).
3. **Adjust colors or typography tokens:**  
   Edit the `@theme` and `:root` tokens at the top of [`src/index.css`](src/index.css) (`--ink`, `--navy`, `--sand`, `--tangerine`, `--teal`).
4. **Regenerate 3D headline font geometry (optional):**  
   If you swap the display font or add extra Unicode characters, re-run:
   ```bash
   node scripts/make-typeface.mjs
   ```

---

## Deploying to Vercel

### Option A — Deploy as a New Vercel Project (GitHub Integration)
1. Go to [vercel.com/new](https://vercel.com/new) and import `Muhammad-Iqbal-Latif/portfolio-website`.
2. Verify the build settings (Vercel auto-detects Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy**. Every push to `main` automatically rebuilds and updates the live site.

### Option B — Replace an Existing Vercel Project (Keep Your Current Domain)
1. Open your existing portfolio project in the Vercel Dashboard.
2. Go to **Settings → Git → Disconnect** the old repository, then connect `Muhammad-Iqbal-Latif/portfolio-website`.
3. Confirm **Framework Preset** = `Vite`, **Build Command** = `npm run build`, **Output Directory** = `dist`, and trigger a redeploy.

### Option C — Deploy via Vercel CLI
```bash
npx vercel login
npx vercel link     # link to an existing project or create a new one
npx vercel --prod   # build and publish to production
```

> **Tip (`vite.config.ts`):** This project enables `vite-plugin-singlefile` so `npm run build` outputs a single portable `dist/index.html`. That deploys directly to Vercel with zero extra configuration; if you later want standard multi-chunk caching on Vercel, simply remove `viteSingleFile()` from `vite.config.ts`.

---

## Author

**Muhammad Iqbal Latif**  
Islamabad, Pakistan  
- **Portfolio:** [blueserpent.vercel.app](https://blueserpent.vercel.app)
- **Email:** [fa23-bct-026@isbstudent.comsats.edu.pk](mailto:fa23-bct-026@isbstudent.comsats.edu.pk)
- **GitHub:** [@Muhammad-Iqbal-Latif](https://github.com/Muhammad-Iqbal-Latif)
