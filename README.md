# Raj Bisen — Cinematic 3D Career Journey Portfolio

An interactive **Cinematic Career Journey Portfolio** built with **Vite, React, TypeScript, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), Framer Motion, GSAP, Zustand, and Web Audio synthesis**, backed by verified portfolio data in `src/data/portfolio.ts`.

## Experience Highlights
- **Cinematic Loading & Intro Screen (`src/components/ui/CinematicLoader.tsx`, `src/components/ui/StartOverlay.tsx`):** Animated `RB` monogram reveal, highway lighting sequence (`"Preparing Raj's Journey..."`), glassmorphism welcome panel with animated gradient typography (`START JOURNEY` / `EXPLORE MY PROFILE`), and single portrait display.
- **Pearl White Mahindra Thar 4x4 & RHD Cockpit (`src/scene/SculptedRoadster.tsx`):** Procedural Pearl Glacier White Thar 4x4 exterior with 7-slot grille, round halo LED headlamps, 18" all-terrain wheels, tailgate spare tire, working night headlight beams, digital twin-pod cluster, 7" telemetry screen, and `Cockpit` / `Chase` / `Hood` / `Cinematic` (`C`) camera modes.
- **Bright Day & Illuminated Night Highway (`src/scene/HighwayLoopWorld.tsx`):** Closed-loop highway with procedural PBR asphalt (`src/game/PbrTextures.ts`), guardrails, valley mountains, distant skyline, instanced foliage, streetlights, moving traffic, and one-click `DAY` / `NIGHT` atmosphere switching.
- **8 Career Destinations (`src/scene/StopLandmarks.tsx` & `src/components/ui/MilestonePanel.tsx`):**
  1. `01` — About Me
  2. `02` — Education (`SISTec-R, Bhopal`, B.Tech AI & ML)
  3. `03` — Technical Skills
  4. `04` — Projects (`DRISHTI`, `AGRI-SMART AI`, `GRAMYASHRI`, `DINCHARYA`, `ALPHASTORE`, `SAFEHER / SAFELOOP`)
  5. `05` — Internships & Experience (`IBM BharatCares` offer status, `CodeAlpha`, `AlphaStore`)
  6. `06` — Certifications & Learning (`IBM SkillsBuild`, `NPTEL`, `Kaggle`, `Google Skills`)
  7. `07` — Achievements & Leadership (`MyGov Campus Ambassador`, `Unstop Campus Crew`, prototypes)
  8. `08` — Contact & Connect (`LinkedIn`, `GitHub`, Resume PDF, validated message composer)
- **Recruiter & Accessibility Controls (`src/components/ui/DriveHud.tsx`, `src/components/ui/SimulatorControls.tsx`, `src/components/ui/ListView.tsx`):** Career destination autopilot navigation, radar minimap, `Profile Settings` (`Day`/`Night`, `Low`/`Medium`/`High` quality, sound, camera), touch steering wheel & `ACCELERATE` / `BRAKE` / `REVERSE` pedals, `prefers-reduced-motion` support, and full `Overview / List View` WebGL fallback.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npx tsc --noEmit
npm run build
```

## Repository & Deployment
- **GitHub:** `https://github.com/rajbisen804-tech/Raj-Bisen-Portfolio.git`
- **Vercel Deployment:** Import this GitHub repository into [Vercel](https://vercel.com) with Framework Preset `Vite`, Build Command `npm run build`, and Output Directory `dist`.
