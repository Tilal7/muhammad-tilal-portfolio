# Motion system — THE SIGNAL

## The core idea

A single luminous dot (`src/motion/SignalLayer.tsx`) travels along a smooth SVG path that runs through every section of the page, in document order. Its position is driven entirely by scroll progress (`scrollY / maxScroll`, via one `ScrollTrigger`) — not by time, not by a separate animation loop. Scroll up, it goes back. Reload halfway down the page, it's already in the right place. There is exactly one signal, one continuous path, one state source.

## How the path is built

1. Each section renders an invisible `<SignalAnchor>` (`src/components/SignalAnchor.tsx`) at a specific, meaningful point — next to the portrait in the hero, centred on the network diagram in Capabilities, beside the timeline rail in Experience, and so on. Each anchor declares its own horizontal position (`data-signal-x`, a percentage of viewport width) so the path can weave left and right rather than running straight down the middle.
2. On mount (and on resize, and on the `window.load` event, to account for late-loading fonts/images reflowing the page), `SignalLayer` reads every anchor's position with `getBoundingClientRect()`, converts the list of points into a smooth curve with `smoothPath()` (`src/motion/catmullRom.ts` — Catmull-Rom points converted to cubic Bézier segments), and writes that as the `d` attribute of a real `<path>`.
3. A single `ScrollTrigger` (`trigger: document.body`, `start: top top`, `end: bottom bottom`) reports scroll progress 0–1. On each update, `path.getPointAtLength(totalLength * progress)` gives the exact point on the curve, and the dot's `cx`/`cy` are set directly — no React re-render per scroll frame, this is pure DOM/GSAP.
4. The dot's colour changes at scene boundaries (mint → electric blue at Capabilities → mint through Work and Language → amber at Experience → mint again at Contact) by comparing progress against each anchor's position as a fraction of total document height (`src/motion/scenes.ts`). The colour itself transitions via a CSS `transition` on `fill`, not a GSAP colour tween, so it's a one-line, cheap, and correctly interruptible.

## Responsiveness and lifecycle

- **Resize / content reflow:** a `ResizeObserver` on the page wrapper (debounced 150ms) rebuilds the path and anchor positions, then calls `ScrollTrigger.refresh()`.
- **Fonts/images loading late:** the `window.load` listener rebuilds once more after everything has actually settled.
- **Mobile:** below 760px, every anchor's `x` collapses to a single value (92%, a thin margin on the right edge) regardless of what each section specifies for desktop — "simplified responsive paths on mobile" from a single `MOBILE_BREAKPOINT` constant, not a second set of hand-tuned coordinates.
- **Cleanup:** the effect's return function kills the `ScrollTrigger` and disconnects the `ResizeObserver`. React 19 StrictMode double-invokes effects in development (mount → cleanup → mount) — this was actually hit and diagnosed during build (see `QA_REPORT.md`); the cleanup is correct and the second mount runs cleanly.
- **No scroll hijacking:** there is no pinning, no `preventDefault` on wheel/touch events, nothing intercepts native scrolling. The signal is a passenger, not a driver.

## Reduced motion

If `prefers-reduced-motion: reduce` is set, `SignalLayer` skips `ScrollTrigger` entirely. The path is still drawn (so the linework stays as a quiet decorative element) but statically, and the dot/glow are hidden outright via `display: none` rather than animated to invisible. Every other GSAP sequence in the app (`Hero`'s entrance, `Work`'s pipeline pulse, `useMagnetic`'s button pull) checks `useReducedMotion()` the same way and either skips its tween or jumps straight to the end state with `clearProps`.

## The reveal system — and the bug it replaced

`.reveal` elements fade up on scroll via a plain `IntersectionObserver` (`src/motion/useScrollReveal.ts`) — deliberately not GSAP, since a one-shot opacity/transform fade needs nothing heavier.

The first version of this only used `IntersectionObserver`, and it had a real, confirmed bug: `IntersectionObserver` only fires for a scroll position the browser actually renders a frame at. Any kind of **jump** — a nav link click, a direct page load with a `#hash` already in the URL, the browser's native scroll-restoration landing a plain refresh mid-page, or reduced-motion disabling the smooth-scroll CSS that would otherwise interpolate through the intermediate frames — can move the viewport straight past a section without that section's elements ever intersecting at any point. The result: content stuck permanently at `opacity: 0`, found during visual QA (full-page screenshots of the dev build showed four sections as a wall of blank colour).

The fix is a second, independent mechanism: a passive, rAF-throttled `scroll` listener that reveals anything whose `getBoundingClientRect().top` is already at or above the viewport — "if you've arrived here, whatever's behind or at your current position should already be visible, no matter how you got here." This runs once on mount too, so it also covers the mid-page-reload case before any scroll event fires at all. `IntersectionObserver` is still the primary mechanism for the nice progressive reveal during ordinary scrolling; the scroll listener is purely the safety net for jumps. See `tests/content.spec.ts` for the four scenarios this is tested against.

## Other motion

- **Hero entrance** (`src/sections/Hero.tsx`): a one-shot GSAP timeline on mount — the heading lines slide up from behind an `overflow: hidden` mask, the portrait reveals through an expanding circular `clip-path` (an "aperture" motif, reinforced by a ring of radiating SVG lines that fade out as it opens) plus a one-pass diagonal light sweep, then the CTAs and caption fade up. Not scroll-triggered — it plays once, on load, and never again.
- **Magnetic buttons** (`src/motion/useMagnetic.ts`): a small (max 10px) pointer-following pull on `.magnetic` elements, fine-pointer devices only (`pointer: fine` media query), skipped under reduced motion.
- **Pipeline pulse** (`src/sections/Work.tsx`): switching the selected project animates a small dot along that project's input→output pipeline diagram once, using the same `getPointAtLength` technique as the main signal, at a much smaller scale.
