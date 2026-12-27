# Muhammad Tilal Shahzad Gill — Portfolio v2.1

**THE SIGNAL** — a cinematic rebuild of the personal portfolio, built with React, TypeScript and GSAP around one continuous idea: a luminous signal that travels through the page as you scroll, changing colour and meaning as it crosses each chapter of the story — identity, intelligence, engineering, language, experience, connection.

v2.1 is a direct response to the site owner's own review of v2.0: a release-blocking blank-hero bug, a palette with a real contrast failure, a generic-feeling nav/heading pattern, a footer layout bug, and a signal that needed to be more than a dot. All of it is documented honestly in `docs/QA_REPORT.md`, including what was actually wrong and why.

**Live (v1, still deployed):** https://tilal7.github.io/muhammad-tilal-portfolio/
**This version:** on branch `feat/portfolio-v2`, not yet merged or deployed.

The original dependency-free v1 site is preserved in [legacy-v1/](legacy-v1/) and on the `main` branch — nothing about it was deleted.

## What this is

A from-scratch rebuild of the same person's real portfolio: genuine freelance work (an AI workout recommendation site, credit-card fraud detection, face/mask detection), genuine education (Iqra University, previously KIET), genuine skills — presented through a deliberate creative system instead of a template. See `docs/CONTENT_GUIDE.md` for exactly which claims are verified vs. which need the site owner's confirmation before this goes live.

## Stack

- **React 19 + TypeScript (strict)** — function components, no class components, no global state library (content is static data, UI state is local).
- **Vite 8** — dev server and build.
- **GSAP 3 + ScrollTrigger** — the signal's scroll-driven path and comet trail, the hero's _decorative_ portrait flourishes (never its actual content — see `docs/MOTION_SYSTEM.md`), magnetic buttons, the project workbench's pipeline pulse, and each section's arrival reaction to the signal.
- **Plain CSS with custom properties** — no Tailwind, no CSS-in-JS. Design tokens in `src/styles/tokens.css`, one stylesheet per section/concern, imported from `src/index.css`.
- **Self-hosted fonts** via `@fontsource` (Fraunces, Work Sans, IBM Plex Mono) — no third-party font CDN request.
- **Playwright** — the test suite in `tests/`.
- **ESLint (flat config) + Prettier**.

No Three.js, no WebGL, no smooth-scroll library — native scrolling plus one well-engineered SVG overlay carries the whole motion system. See `docs/MOTION_SYSTEM.md` for why.

## Project structure

```
src/
  components/   Header, Footer, Button, ScrollProgress, SignalAnchor
  sections/     Hero, About, Capabilities, Work, Language, Experience, Contact
  motion/       SignalLayer, gsapSetup, useReducedMotion, useMagnetic, useScrollReveal, catmullRom
  hooks/        useActiveSection, useHashScroll
  data/         personal.ts, nav.ts, skills.ts, projects.ts, experience.ts, content.ts, types.ts
  styles/       tokens.css + one stylesheet per section, all imported from index.css
public/
  images/       profile.jpg, favicon.svg, og-image.png
  documents/    résumé PDF
scripts/        generate-og-image.mjs (regenerates public/images/og-image.png)
tests/          Playwright specs
legacy-v1/      the original static site, preserved as-is
docs/           this documentation set
```

Content lives in `src/data/*.ts`, completely separate from the components that render it — adding a project, a timeline entry or a skill category never touches JSX.

## Local development

```bash
npm install
npm run dev
```

Opens at **http://localhost:5183/muhammad-tilal-portfolio/** (port 5183 is deliberately different from the usual Vite default, chosen so this can run alongside the unrelated StudyNest project without a port clash).

## Production build

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally, port 5183
```

## Linting, formatting, tests

```bash
npm run lint          # ESLint
npm run format        # Prettier, writes
npm run format:check  # Prettier, check only
npm test              # Playwright, all browsers (installs browsers first: npx playwright install)
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages automatically **on push to `main`** — pushing to or merging into `feat/portfolio-v2` does **not** trigger it. Nothing deploys until the site owner reviews this branch and merges it themselves. See `docs/DEVELOPMENT.md` for the exact merge/deploy procedure and for how to update the résumé, portrait, or links independently of a full redeploy.

`vite.config.ts` sets `base: '/muhammad-tilal-portfolio/'` to match the repository name — if the repository is ever renamed, that line and the `<link rel="canonical">`/OG URLs in `index.html` need to change together.

## Known limitations

- The source portrait (`public/images/profile.jpg`) is 400×400px. It reads cleanly at the sizes used in this design, but a higher-resolution original would allow more hero-scale compositions later.
- The "Language data" section intentionally uses a generic, truthful capability description rather than naming a specific platform or client — no verified record of that work's exact details (platform name, dates) was available at build time. See `docs/CONTENT_GUIDE.md`.
- JS bundle is ~123KB gzipped (React + GSAP + ScrollTrigger + app code). Lighthouse performance is 99–100/100 on desktop; under Lighthouse's own throttled-mobile simulation it ranges 75–81/100 run to run (genuinely noisy at this throttling level on the build machine, not a single clean number) with LCP 2.9–3.1s under that specific profile. Accessibility, Best Practices and SEO are 100/100 on both presets. The richer v2.1 signal motion (comet trail, per-section arrival reactions) cost some of this versus the v2.0 baseline — an acknowledged trade-off, not an oversight. See `docs/QA_REPORT.md` for exact methodology and numbers.
