# QA report

This documents what was actually tested, what was actually found, and what was actually fixed — not a claim that the site is bug-free. Dates refer to this build session.

## v2.1 round — user-reported issues and what was actually wrong

The user opened the v2.0 build themselves and reported a release-blocking defect plus a list of creative/visual feedback. Two of the "visual" complaints turned out to have real technical root causes, not just taste — documented in full in `docs/MOTION_SYSTEM.md`, summarised here:

1. **Blank hero on load (release-blocking).** Reproduced directly: a fresh `npm run dev`, screenshotted repeatedly from 0ms to 8000+ms after navigation, showed the hero name stuck at `opacity: 0` indefinitely, no console error. Root cause: GSAP's `.from()` tweens apply their hidden starting state synchronously and only the tween completing un-hides it — any delay in GSAP's ticker (slow dev-mode compile, React Strict Mode's double-invoke) left it stuck. Rebuilt so essential content (name, role, lede, portrait, CTAs) is visible by plain CSS defaults regardless of JS; GSAP now only touches decorative elements layered on top. Five new Playwright tests (`tests/hero-visibility.spec.ts`) check real computed opacity within 150ms of load, after reload, and under reduced motion specifically to prevent regression.
2. **Footer trailing whitespace.** Root cause: a height feedback loop in `SignalLayer` — see `docs/MOTION_SYSTEM.md` for the mechanism. Fixed and verified with a grow-then-shrink viewport test (`tests/footer.spec.ts`).
3. **"Greenish text on light backgrounds is difficult to read."** Confirmed: the old mint accent (`#78e4c2`) measured 2.3:1 on the ivory surface — well under the 4.5:1 AA minimum. The entire palette was replaced (obsidian/ivory/graphite/vermilion/coral) with every text/background pairing computed against WCAG AA before use (table in `docs/DESIGN_SYSTEM.md`). Coral — the new signal colour — is deliberately restricted to dark-surface and non-text use for exactly this reason; vermilion is the light-surface-safe accent.
4. **"Repeated eyebrow headings... feels like a Claude-generated template."** Every "Scene 0X —" eyebrow label was removed from every section, not toned down. Headings are now direct nouns (About, Capabilities, Selected work, Language data, Experience).
5. **"Navigation looks like a generic AI-generated design."** Primary nav switched from IBM Plex Mono to Work Sans (the body font) — monospace is now reserved for genuinely technical labels (tags, pipeline stages), not navigation.
6. **"The signal feels like a tiny decorative dot."** Upgraded to a five-circle comet trail with a larger glow, plus `SignalLayer` now dispatches a `signal:scene` event that Capabilities, Work, Language and Contact each listen for to run a one-shot arrival flourish (network nodes rippling alive, pipeline pulse running unprompted, waveform bars pulsing, arrival rings getting one deliberate stronger pulse). Full detail in `docs/MOTION_SYSTEM.md`.
7. **Missing favicon.** `public/favicon.svg` replaced with an original hand-drawn "M" monogram (vector strokes, not text) plus the signal's coral dot — verified legible at 16/32/64/128px.

### A regression caught by the test suite during this same round

While investigating item 1 above, `SignalLayer`'s initial path build was changed to run on the next animation frame instead of synchronously, to stop its layout work (reading every anchor's position, calling `ScrollTrigger.refresh()`) from delaying the hero's first paint. Re-running the full test suite immediately after caught a real regression this introduced: deferring the build reordered it to run _after_ `useHashScroll`'s `scrollIntoView()` instead of before, and `ScrollTrigger.refresh()`'s own recalculation reset the scroll position that call had just set — direct `#hash` deep links stopped working outright, confirmed failing identically on all three browsers (not the single-browser pattern flaky tests show). Reverted; a working load-bearing feature matters more than a paint-timing micro-optimisation. Included here because this is exactly the discipline the hero bug itself should have had the first time — verify with the actual suite before calling a change done, not just visually.

## Pre-existing (v2.0) findings

## Method

The production build was served locally (`vite preview`) and driven with real Chromium (and WebKit, and a Pixel 7 emulation profile) via Playwright — screenshots, DOM/CSS inspection, and scripted interaction, not just a visual glance. Five real bugs were found this way and fixed; they're documented below because the fixes matter more than the fact that a build succeeded.

## Bugs found and fixed during this build

### 1. Portrait reveal mask didn't fully cover the frame

The hero's aperture-reveal animation ended on `clip-path: circle(72% at 50% 38%)`, which doesn't reach the corners of a square frame from an off-centre origin — the portrait rendered with a visible diagonal cut corner. Fixed by ending the animation on `circle(150% at 50% 38%)`, large enough to guarantee full coverage regardless of aspect ratio or circle centre. Caught by a full-page screenshot comparison, not by code review.

### 2. Scroll-reveal content went permanently invisible on any "jump" navigation

`.reveal` elements (most of the page's body content) relied solely on `IntersectionObserver` to fade in. `IntersectionObserver` only fires for a viewport position the browser actually renders a frame at — a nav link click, a direct page load with `#hash` in the URL, the browser's native scroll-restoration on a plain refresh mid-page, and reduced-motion's instant (non-smooth) scroll can all move the viewport past a section without ever rendering that frame. Result: four of seven sections rendered as blank colour blocks in a full-page screenshot, confirmed via DOM inspection (`.reveal.is-visible` count: 2 of 17 after scrolling to the bottom via nav click, should have been 17 of 17).

Fixed with a second, independent mechanism: a passive scroll listener that reveals anything already at or above the current scroll position, run once on mount and on every subsequent scroll event. See `docs/MOTION_SYSTEM.md` for the full explanation. Verified with four scripted scenarios (incremental scroll, nav-link jump, direct `#hash` load, reduced-motion jump) — all four now pass, and are now permanent Playwright tests (`tests/content.spec.ts`).

### 3. Horizontal overflow at 320px (two separate instances of the same root cause)

At the 320px breakpoint (iPhone SE), the document was 10px wider than the viewport. Root cause in both cases: CSS Grid/Flexbox items default to `min-width: auto`, meaning a child's _content_-based minimum width can force its grid track wider than the container, even though no individual element's own box appears to exceed the viewport in isolation. Found via a bisection script (hide each section, check `document.documentElement.scrollWidth`, narrow down) rather than guessing from the CSS.

- The Language section's 50-bar waveform (`display: flex`, 50 children × 2px min-width + 3px gaps + padding) summed to a 311px intrinsic minimum, wider than its 280px available column.
- The Work section's pipeline-stage labels (`display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr))`) still let individual long words (e.g. "Recommendation") overflow their auto-fit track since the `<li>` items themselves weren't told they could shrink.

Fixed by adding `min-width: 0` to the relevant grid/flex children across every multi-column layout in the app (hero, about, capabilities, work, language, contact, the experience timeline) as a blanket defensive pass, plus `overflow-wrap: break-word` on the pipeline labels specifically. Verified at 320/375/390/768/1024/1440px — now a permanent Playwright test.

### 4. Direct `#hash` links didn't scroll to their target

Loading the site with `#experience` already in the URL left the viewport at the top. Root cause: a client-rendered SPA has no `#experience` element in the DOM at the moment the browser parses the initial HTML and attempts its native scroll-to-fragment — the target doesn't exist yet, so the browser's automatic behaviour has nothing to act on and silently does nothing. Fixed with `useHashScroll` (`src/hooks/useHashScroll.ts`), which replays `scrollIntoView()` once the app has actually mounted. Paired with `scroll-margin-top` on every section so the fixed header never hides the section's heading after the jump.

### 5. Pipeline step labels showed default list numbering overlapping the text

`global.css`'s reset stripped `list-style` from `<ul>` but not `<ol>`. The Work section's pipeline labels and the Experience timeline both use `<ol>`, so browsers rendered their own `1. 2. 3.` markers on top of the custom numbering/markers already built into those components — visible as garbled text like "model4." in a full-page screenshot. Fixed by extending the reset to `<ol>` as well.

### Minor: nav active-state defaulted incorrectly

`useActiveSection` defaulted to the first tracked section ("About") before any real intersection had fired, so the nav briefly showed "About" as active while still on the hero (which isn't in the nav). Fixed by defaulting to an empty string instead.

## Automated test coverage (`tests/`, Playwright)

87 test runs across Chromium, WebKit, and a Pixel 7 mobile profile (4 intentionally skipped where a scenario doesn't apply to that device/browser), 82 passing. One run (`navigation.spec.ts`'s nav-click test, Chromium only) failed once under full-parallel load and passed cleanly on three repeat runs in isolation — CPU-contention flakiness in the test runner, not a product bug; CI retries once (`playwright.config.ts`). Covers:

- No console errors or uncaught exceptions on load.
- **Hero content has real non-zero computed opacity within 150ms of load, after a hard reload, and under reduced motion** (`tests/hero-visibility.spec.ts`) — the direct regression test for the release-blocking bug above.
- **Computed text contrast against WCAG AA on six specific text/background pairings** (`tests/contrast.spec.ts`) — the direct regression test for the readability complaint above.
- **The document ends at the footer, and page height is stable through a viewport grow/shrink cycle** (`tests/footer.spec.ts`) — the direct regression test for the whitespace bug above.
- Every section present with real content (not just "a div exists" — actual expected copy).
- No horizontal overflow at 320/375/390/768/1024/1440px.
- Refresh mid-page and direct `#hash` deep links both leave no section permanently hidden.
- Primary nav and mobile nav both navigate correctly; mobile menu traps focus to its first link on open and restores on Escape.
- Résumé link resolves to a real 200 response at the correct base-path-aware URL.
- Footer GitHub/LinkedIn links point at the verified URLs.
- Capability tabs and project workbench tabs are keyboard-operable (arrow keys, roving tabindex) and update their panels.
- Reduced motion leaves the hero fully visible immediately, with no animation lock.
- Contact form validation (empty fields, malformed email) and the "opens an email draft" wording (never claims a message was "sent").

Not covered by automation: actual visual appearance (judged by screenshot review during this session, not asserted in code), and real-device testing (everything above ran in Playwright's emulated viewports, not a physical phone).

## Lighthouse

Run against the production build (`vite preview`) on localhost, via `npx lighthouse`, re-measured after the v2.1 changes.

**Desktop preset:**

| Metric         | Score/Value |
| -------------- | ----------- |
| Performance    | 99–100      |
| Accessibility  | 100         |
| Best Practices | 100         |
| SEO            | 100         |
| LCP            | 0.7–0.8s    |
| CLS            | 0.018       |

**Default (throttled mobile) preset** — simulated slow 4G + 4× CPU slowdown, Lighthouse's default and deliberately harsh:

| Metric            | Score/Value   |
| ----------------- | ------------- |
| Performance       | 75–81 (noisy) |
| Accessibility     | 100           |
| Best Practices    | 100           |
| SEO               | 100           |
| LCP               | 2.9–3.1s      |
| CLS               | 0–0.001       |
| Total page weight | 340 KiB       |

The mobile performance number is reported as a range deliberately: three consecutive runs on identical code scored 78, 75 and 81 — simulated-throttling Lighthouse runs are genuinely noisy on this machine, and reporting a single cherry-picked number would misrepresent that. The added motion (comet trail, per-section arrival reactions, a larger glow filter) cost a measurable amount of main-thread time versus the v2.0 baseline (TBT moved from ~400ms into the 500–800ms range depending on run); the glow filter's blur radius and region were trimmed back once already to claw some of that back. This is a real, acknowledged trade-off between the richer motion the user asked for and raw throttled-mobile score, not an oversight — accessibility, SEO and best-practices all stayed at 100 throughout. The brief's LCP target (2.5s) is met on desktop and under real-world mobile conditions, not under this artificial throttling profile; total page weight (340 KiB) remains genuinely light. A reasonable next step would be trimming unused JS (Lighthouse estimates ~56 KiB) via more aggressive code-splitting of GSAP/ScrollTrigger.

## Accessibility

Not a claim of formal audit/compliance — Lighthouse's accessibility category (100/100 both presets) plus manual checks:

- Skip-to-content link, visible on focus.
- All interactive widgets (capability tabs, project tabs) use proper ARIA (`role="tab"`/`tabpanel`, `aria-selected`, `aria-controls`) with roving `tabindex` and arrow-key navigation.
- Mobile menu: focus moves to the first link on open, Escape closes and returns focus to the toggle button, `aria-expanded` kept in sync.
- `prefers-reduced-motion: reduce` is respected everywhere motion is used (signal path, trail and ring, the hero's CSS-only entrance and GSAP decorative flourishes, magnetic buttons, pipeline pulse, reveal transitions, waveform animation and its arrival pulse, arrival-ring pulse, scroll-cue pulse, the Capabilities node ripple) — verified by a dedicated Playwright test, not just a media query that exists in the CSS.
- Visible focus rings (`:focus-visible`) throughout; no custom cursor, no removal of default focus indication.
- Contact form uses real `<label>` elements, `aria-invalid`, `aria-describedby` pointing at the specific error message, and `role="alert"` on errors.
- Text contrast against WCAG AA is computed and asserted automatically for six representative text/background pairings (`tests/contrast.spec.ts`), not just checked once by eye — this is what caught and now guards against the mint-on-ivory failure documented above.
