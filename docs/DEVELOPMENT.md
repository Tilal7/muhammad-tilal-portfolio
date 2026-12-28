# Development

## Prerequisites

- Node.js (tested on v24.18.0; anything v20+ should work)
- npm

## Local development

```bash
npm install
npm run dev
```

Vite serves at **http://localhost:5183/muhammad-tilal-portfolio/** — note the trailing path, which matches the production `base` path (`vite.config.ts`), so relative asset resolution behaves identically to the deployed site. Port 5183 was deliberately chosen to avoid colliding with other projects' dev servers running at the same time (the unrelated StudyNest project in particular).

## Production build and preview

```bash
npm run build     # type-checks (tsc -b) then builds to dist/
npm run preview   # serves dist/ at http://localhost:5183/muhammad-tilal-portfolio/
```

Note: Vite's preview server refuses to run two instances for the same project simultaneously, even on different ports ("command-lock"). If a previous `preview` process is still running, stop it first (or let the current one finish) before starting another.

## Linting, formatting, type-checking

```bash
npm run lint           # ESLint (flat config, eslint.config.js)
npm run format         # Prettier — writes
npm run format:check   # Prettier — check only, used in CI
npx tsc -b             # type-check only, no build output
```

## Tests

```bash
npx playwright install        # one-time, installs browser binaries
npm test                      # runs tests/*.spec.ts across chromium, webkit, mobile-chrome
npm run test:ui               # Playwright's interactive UI runner
```

`playwright.config.ts` builds and serves the production build itself (`webServer.command`) on port 5185 (separate from the dev-server port), so `npm test` is a true production-build test, not a dev-server test. See `docs/QA_REPORT.md` for what's covered and the bugs this suite was written to catch.

## Branching and merge/deploy procedure

This rebuild lives entirely on `feat/portfolio-v2`. The original v1 site is untouched on `main` and is still what's live at the GitHub Pages URL. **Nothing in this branch deploys automatically to `main` or to the live site.**

When the site owner has reviewed this branch and is ready to go live:

1. Open a PR from `feat/portfolio-v2` into `main` (or merge locally) — review the diff one more time.
2. Merge into `main`.
3. `.github/workflows/deploy.yml` triggers automatically on that push to `main`: installs deps, lints, builds, and publishes `dist/` to GitHub Pages via `actions/deploy-pages`.
4. In the repository's **Settings → Pages**, confirm the source is set to "GitHub Actions" (not "Deploy from a branch", which is how v1 was likely configured, since it had no build step).
5. First deploy may take a minute or two to propagate; subsequent visits to `https://tilal7.github.io/muhammad-tilal-portfolio/` serve the new build.

To deploy manually without merging (e.g. to preview on Pages from a different branch), the workflow also supports `workflow_dispatch` — trigger it manually from the Actions tab, but note its `on: push: branches: [main]` trigger means a manual run will still build whatever `main` currently points to, not the branch you're viewing it from, unless the workflow file itself is temporarily edited.

## Keeping this isolated from other projects

- Dev server port (5183) and test port (5185) are both chosen to avoid the common `5173`/`3000` defaults other local projects (including StudyNest) are more likely to use.
- Nothing in this repo touches global git config, other repositories, or processes outside this project directory.
- `legacy-v1/` and the `main` branch are both left exactly as they were found — this is a strictly additive rebuild on a new branch.
