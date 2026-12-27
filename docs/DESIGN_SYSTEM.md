# Design system — THE SIGNAL

## Palette

Defined in `src/styles/tokens.css`. Two dark surfaces, one light surface, one signal colour, two sparingly-used accents — nothing else.

| Token                       | Value                 | Use                                                                        |
| --------------------------- | --------------------- | -------------------------------------------------------------------------- |
| `--c-obsidian`              | `#101416`             | Primary dark surface (hero, capabilities, work, experience)                |
| `--c-charcoal`              | `#171c1e`             | Reserved secondary dark surface                                            |
| `--c-paper`                 | `#f1f0e9`             | Light surface (about, language, contact) and text-on-dark                  |
| `--c-grey` / `--c-grey-dim` | `#9ba6a4` / `#5b6563` | Secondary text, borders                                                    |
| `--c-mint`                  | `#78e4c2`             | **The signal.** Hero, identity, engineering, language, contact             |
| `--c-blue`                  | `#6cb4ec`             | Reserved for computational/network visuals — the Capabilities section only |
| `--c-amber`                 | `#e8a33d`             | Reserved for warmth — the Experience timeline only                         |

Sections alternate dark/light down the page (hero dark → about light → capabilities dark → work dark → language light → experience dark → contact light) for editorial rhythm, not for decoration's sake — each transition is also a scene boundary in the signal's journey.

No gradients are used anywhere except the two deliberately small ones: the waveform bars (`language.css`) and the portrait's one-shot light-sweep on load (`hero.css`). Everything else is a flat fill or a 1px border.

## Type

Three families, each doing one job, self-hosted via `@fontsource`:

- **Fraunces** (variable, incl. italic) — all headings, the pull-quote, the italic role line. A serif with enough character to carry the hero without needing an effect to do the work.
- **Work Sans** — all body copy.
- **IBM Plex Mono** — labels, eyebrows ("Scene 01 — Identity"), nav, buttons, tags. Anything that reads as a system label rather than prose.

Fluid sizing throughout via `clamp()` (`--fs-hero`, `--fs-h2`, `--fs-h3`, `--fs-body`, `--fs-lede` in `tokens.css`) — no separate mobile/desktop font-size overrides needed.

## Spacing and layout

An 8-step spacing scale (`--space-3xs` through `--space-2xl`) and a single `.shell` container (`max-width: 76rem`, fluid `clamp()` side padding) used by every section. Sections alternate `.section-dark` / `.section-light`; `.section` itself carries the vertical rhythm (`padding-block: var(--space-xl)`) and `scroll-margin-top` so anchor navigation never hides a section's heading under the fixed header.

## Anti-slop checklist — what was deliberately avoided

Per the brief's own list: no purple/blue gradient backgrounds, no glassmorphism, no identical rounded cards repeated section to section, no floating decorative spheres, no fake skill percentage bars (capabilities are a selectable map, not a progress bar), no fake terminal, no bento grid, no badge/pill soup, no fake client logos, no fake stats or counters, no typewriter effect, no glowing-border-on-everything, no identical fade-up on every single element (the reveal system is deliberately restrained — see `MOTION_SYSTEM.md`), no fake testimonials, no stock imagery. The one real photograph (the portrait) is the only image used as imagery; every other visual is original linework, an SVG network diagram, an SVG pipeline diagram, or CSS-driven waveform bars.

## Where to change things

- **Colour or type tokens:** `src/styles/tokens.css` only — every section stylesheet consumes these as `var(...)`, nothing hardcodes a hex value outside this file (check before adding new colours).
- **A new section's look:** add `src/styles/<section>.css`, import it from `src/index.css` in the same position as the others.
- **Buttons:** `src/components/Button.tsx` + the `.btn`/`.btn-solid`/`.btn-outline`/`.btn-ghost` rules in `src/styles/components.css` — there are exactly three variants, resist adding a fourth without a real need.
