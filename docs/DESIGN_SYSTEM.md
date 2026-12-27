# Design system — THE SIGNAL

## Palette (v2.1)

Defined in `src/styles/tokens.css`. The original mint/blue/amber system was replaced after user review called it "generic" and flagged real readability problems. Every pairing below was checked against WCAG AA — see the ratios in the table, computed with the standard relative-luminance formula, not estimated.

| Token           | Value     | Use                                                                                   | Verified contrast                                                              |
| --------------- | --------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `--c-obsidian`  | `#151419` | Primary dark surface                                                                  | —                                                                              |
| `--c-graphite`  | `#343238` | Secondary dark surface                                                                | —                                                                              |
| `--c-ivory`     | `#f6f2ea` | Primary light surface                                                                 | —                                                                              |
| `--c-stone`     | `#77736d` | Non-text borders/decoration on light surfaces                                         | 4.22:1 on ivory (fails small text AA — never used as small text there)         |
| `--c-stone-dim` | `#a6a19a` | Secondary/dim text on **dark** surfaces                                               | 7.14:1 on obsidian                                                             |
| `--c-vermilion` | `#c23b2b` | Text-safe accent on **light** surfaces; large-only emphasis on dark                   | 4.76:1 on ivory; 3.45:1 on obsidian (large text/non-text only)                 |
| `--c-coral`     | `#ff765f` | **The signal's own colour** — dark-surface text/accent and all non-text glow/fill use | 6.99:1 on obsidian; **2.35:1 on ivory — never used as text on light surfaces** |

Semantic layer: `--signal-core` = coral, `--accent-deep` = vermilion. `--ink-on-light-dim` resolves to graphite (11.33:1 on ivory), not stone — stone alone fails AA for body text at 4.22:1, so it's reserved for borders, large text and decoration.

The signal stays coral through every scene except Capabilities, where it deepens to vermilion for the one deliberate "entering computational territory" shift (see `scenes.ts`) — not a different hue per section. Dropping the third (amber) accent from the original version was a deliberate simplification: fewer colours reads more authored, not less.

Sections alternate dark/light down the page (hero dark → about light → capabilities dark → work dark → language light → experience dark → contact light). The page's `body` background is obsidian (matching the hero and footer, the first and last elements) specifically so that any sub-pixel layout rounding at either end is invisible rather than a glaring light sliver against a dark edge.

## Type

Three families, self-hosted via `@fontsource`:

- **Fraunces** (variable, incl. italic) — all headings, the pull-quote, the italic role line.
- **Work Sans** — body copy **and navigation** (the original nav used IBM Plex Mono throughout, which read as a generic "developer portfolio" tech-label aesthetic on user review; only genuinely technical labels — tags, pipeline stage names, the portrait caption — stay mono now).
- **IBM Plex Mono** — tags, pipeline labels, the portrait caption, the footer copyright line. Reserved for things that are actually system/technical labels, not used for prose or navigation.

## Headings

No eyebrow labels, no "Scene 0X" prefixes, no repeated subtitle template above every `<h2>`. Direct, specific titles only: About, Capabilities, Selected work, Language data, Experience, and the contact section's own closing line. This was a direct response to user feedback that the repeated eyebrow/number pattern read as a template rather than an authored page — removed everywhere, not just toned down.

## Anti-slop checklist — what was deliberately avoided

No purple/blue gradient backgrounds, no glassmorphism, no identical rounded cards repeated section to section, no floating decorative spheres, no fake skill percentage bars, no fake terminal, no bento grid, no badge/pill soup, no fake client logos, no fake stats or counters, no typewriter effect, no glowing-border-on-everything, no fake testimonials, no stock imagery, no repeated eyebrow/section-number heading template. The one real photograph (the portrait) is the only image used as imagery; every other visual is original linework, an SVG network diagram, an SVG pipeline diagram, or CSS-driven waveform bars.

## Where to change things

- **Colour or type tokens:** `src/styles/tokens.css` only. Before adding a new colour, compute its contrast against both `--c-obsidian` and `--c-ivory` the same way `docs/QA_REPORT.md` documents — don't eyeball it.
- **A new section's look:** add `src/styles/<section>.css`, import it from `src/index.css` in the same position as the others.
- **Buttons:** `src/components/Button.tsx` + `.btn`/`.btn-solid`/`.btn-outline`/`.btn-ghost` in `src/styles/components.css`.
- **Favicon:** `public/favicon.svg` — a hand-drawn "M" monogram (three stroked line segments, not a text glyph, so it stays crisp at 16px) with the signal's coral dot as an accent. Edit the raw path coordinates directly; there's no build step for it.
