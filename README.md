# Muhammad Tilal Shahzad Gill — Personal Portfolio

**Live:** https://tilal7.github.io/muhammad-tilal-portfolio/

![Portfolio hero screenshot](docs/images/hero-screenshot.png)

## The Signal

The site is built around one continuous idea: a luminous signal that travels through the page as you scroll, changing colour and behaviour as it crosses each chapter of the story — identity, intelligence, engineering, language, experience, connection. It's not a decorative loop; its position is tied directly to scroll progress along a smooth SVG path, it leaves a short comet trail, and four sections each run a one-shot reaction (a network diagram rippling alive, a pipeline pulse, a waveform pulse, an arrival pulse on the contact rings) the moment the signal actually arrives there. Full architecture in [docs/MOTION_SYSTEM.md](docs/MOTION_SYSTEM.md).

## Interactive features

- **Scroll-driven signal** — one continuous SVG path, colour-shifting, trailed, reacting per section (see above).
- **Capability map** — a selectable network diagram in place of generic skill bars; each node reveals the technologies and context behind it.
- **Project workbench** — a keyboard-navigable project selector with a live input→processing→output pipeline diagram per project.
- **Original waveform illustration** — an abstract, clearly-labelled-as-illustrative visualisation for the language-data section (no real or implied audio).
- **Accessible contact form** — real inline validation, honest copy (it opens a pre-filled email draft; it never claims to have sent anything).
- **Full reduced-motion support** — every animation in the app, including the signal itself, has a static or simplified equivalent.

## Technology stack

- **React 19 + TypeScript (strict)**
- **Vite 8** — dev server and build
- **GSAP 3 + ScrollTrigger** — the signal's path and trail, decorative hero flourishes, the project pipeline pulse, and each section's arrival reaction. GSAP never controls whether essential content is visible — see [docs/MOTION_SYSTEM.md](docs/MOTION_SYSTEM.md) for why that distinction matters.
- **Plain CSS with custom properties** — no Tailwind, no CSS-in-JS. Design tokens in `src/styles/tokens.css`, one stylesheet per section.
- **Self-hosted fonts** via `@fontsource` (Fraunces, Work Sans, IBM Plex Mono) — no third-party font requests.
- **Playwright** — the test suite in `tests/`.
- **ESLint (flat config) + Prettier**.

No Three.js, no WebGL, no smooth-scroll library — native scrolling plus one SVG overlay carries the whole motion system.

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
legacy-v1/      the original dependency-free static site, preserved for history
docs/           design, motion, content and QA documentation
```

Content lives entirely in `src/data/*.ts`, separate from the components that render it — adding a project, a timeline entry or a skill category never touches JSX. See [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) for exactly where each piece of content comes from and how to update it.

## Local development

```bash
npm install
npm run dev
```

Opens at **http://localhost:5183/muhammad-tilal-portfolio/**.

## Production build

```bash
npm run build      # type-checks then builds to dist/
npm run preview    # serves the production build locally
```

## Linting, formatting, tests

```bash
npm run lint           # ESLint
npm run format         # Prettier, writes
npm run format:check   # Prettier, check only
npx playwright install # one-time, installs browser binaries
npm test               # Playwright, across Chromium, WebKit, and a Pixel 7 profile
```

## Accessibility and responsive design

Targets WCAG 2.2 AA. Every text/background colour pairing in the palette was computed against AA before use (table in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)), asserted automatically in `tests/contrast.spec.ts`. Keyboard-operable capability and project tabs (roving `tabindex`, arrow keys), a focus-trapped mobile menu, visible focus rings throughout, semantic form labelling, and full `prefers-reduced-motion` support across every animated element including the signal itself. Verified at 320/375/390/768/1024/1440/1920px with no horizontal overflow at any width.

## Testing and performance results

87 Playwright test runs across three browser profiles, consistently 81–82 passing with 5 intentionally skipped (device-specific scenarios) — see [docs/QA_REPORT.md](docs/QA_REPORT.md) for the handful that are known-flaky under heavy parallel load (verified reliable in isolation) rather than real failures.

Lighthouse, measured against the production build:

|                | Desktop | Mobile (throttled)                   |
| -------------- | ------- | ------------------------------------ |
| Performance    | 99–100  | 75–81 (noisy at this throttle level) |
| Accessibility  | 100     | 100                                  |
| Best Practices | 100     | 100                                  |
| SEO            | 100     | 100                                  |

Reported as a range where the metric is genuinely noisy run to run, not a single cherry-picked number. Full methodology and the real trade-offs behind the mobile figure in [docs/QA_REPORT.md](docs/QA_REPORT.md).

## Updating content

- **New project:** add an entry to `src/data/projects.ts` — `Work.tsx` picks it up automatically.
- **New experience/education entry:** add to `src/data/experience.ts`.
- **New skill category:** add to `src/data/skills.ts` — the capability map resizes itself automatically.
- **Replacing the portrait:** overwrite `public/images/profile.jpg`, keep it square.
- **Replacing the résumé:** overwrite `public/documents/Muhammad_Tilal_Shahzad_Gill_Resume.pdf`.
- **Regenerating the social-share image:** edit `scripts/og-template.html`, run `node scripts/generate-og-image.mjs`.

Full detail in [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) and [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Documentation

- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — palette, type, verified contrast ratios
- [docs/MOTION_SYSTEM.md](docs/MOTION_SYSTEM.md) — the signal's architecture, and two real bugs found and fixed while building it
- [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) — where every piece of content came from, and what still needs verification
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) — local dev, build, deployment procedure
- [docs/QA_REPORT.md](docs/QA_REPORT.md) — everything actually tested, actually found, actually fixed

## History

This is a from-scratch rebuild of a dependency-free HTML/CSS/JS portfolio, preserved as-is in [legacy-v1/](legacy-v1/) for reference. The rebuild went through two review rounds with the site owner before release — a creative-direction pass and a defect/accessibility pass — both documented honestly in `docs/QA_REPORT.md`, including what was wrong and why, not just what shipped.
