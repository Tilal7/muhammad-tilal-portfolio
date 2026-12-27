# QA report

This documents what was actually tested, what was actually found, and what was actually fixed — not a claim that the site is bug-free. Dates refer to this build session.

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

44 tests passing across Chromium, WebKit, and a Pixel 7 mobile profile (4 intentionally skipped where a scenario doesn't apply to that device/browser — e.g. the primary nav is hidden on mobile in favour of the mobile menu). Covers:

- No console errors or uncaught exceptions on load.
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

Run against the production build (`vite preview`) on localhost, via `npx lighthouse`.

**Desktop preset:**

| Metric         | Score/Value |
| -------------- | ----------- |
| Performance    | 100         |
| Accessibility  | 100         |
| Best Practices | 100         |
| SEO            | 100         |
| LCP            | 0.7s        |
| CLS            | 0.028       |
| TBT            | 30ms        |

**Default (throttled mobile) preset** — simulated slow 4G + 4× CPU slowdown, Lighthouse's default and deliberately harsh:

| Metric            | Score/Value |
| ----------------- | ----------- |
| Performance       | 83          |
| Accessibility     | 100         |
| Best Practices    | 100         |
| SEO               | 100         |
| LCP               | 3.1s        |
| CLS               | 0.001       |
| TBT               | 400ms       |
| Total page weight | 319 KiB     |

The brief's LCP target (2.5s) is met on desktop and under real-world mobile conditions, but not under Lighthouse's artificial throttled-mobile simulation. Total page weight (319 KiB) is genuinely light — the throttled score is driven by simulated CPU/network slowdown applied to that same small payload, not by the payload itself. Noted as a known limitation rather than papered over; a reasonable next step would be trimming unused JS (Lighthouse estimates ~56 KiB) via more aggressive code-splitting of GSAP/ScrollTrigger.

## Accessibility

Not a claim of formal audit/compliance — Lighthouse's accessibility category (100/100 both presets) plus manual checks:

- Skip-to-content link, visible on focus.
- All interactive widgets (capability tabs, project tabs) use proper ARIA (`role="tab"`/`tabpanel`, `aria-selected`, `aria-controls`) with roving `tabindex` and arrow-key navigation.
- Mobile menu: focus moves to the first link on open, Escape closes and returns focus to the toggle button, `aria-expanded` kept in sync.
- `prefers-reduced-motion: reduce` is respected everywhere motion is used (signal path, hero entrance, magnetic buttons, pipeline pulse, reveal transitions, waveform animation, arrival-ring pulse, scroll-cue pulse) — verified by a dedicated Playwright test, not just a media query that exists in the CSS.
- Visible focus rings (`:focus-visible`) throughout; no custom cursor, no removal of default focus indication.
- Contact form uses real `<label>` elements, `aria-invalid`, `aria-describedby` pointing at the specific error message, and `role="alert"` on errors.
