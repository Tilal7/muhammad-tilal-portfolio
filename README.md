# Muhammad Tilal Shahzad Gill — Portfolio

A personal portfolio site built from scratch in plain HTML, CSS and JavaScript — no framework, no component library, no build step.

**Live site:** https://tilal7.github.io/muhammad-tilal-portfolio/
**Author:** Muhammad Tilal Shahzad Gill — [github.com/Tilal7](https://github.com/Tilal7)

---

## Why it looks like this

Most portfolio templates share the same shortcuts — purple-to-blue gradient text, a dark hero with a blurry glowing orb, three feature cards in a row, emoji as icons, rounded-everything, a pricing-page font stack. I wanted this one to look made, not generated, so every section was a deliberate choice instead of a default:

- **One committed palette, no gradients.** Warm ink (`#0e0d0c`) and paper cream (`#f5efe4`), alternating section by section, with a single burnt-orange accent (`#ff5a36`) used sparingly for emphasis — not purple, not a glow.
- **Type does the heavy lifting.** [Fraunces](https://fonts.google.com/specimen/Fraunces) (a serif with real character) for headings, [Work Sans](https://fonts.google.com/specimen/Work+Sans) for body copy, [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) for labels and tags — no default Inter/system-ui, no mixed serif/sans mid-sentence.
- **A real interactive background, not a decorative one.** The canvas behind the dark sections (`assets/js/script.js`) is a small particle simulation that reacts to the cursor/touch — particles are nudged away from the pointer and glow the accent color near it. It's hand-written with the Canvas API, not a copy-pasted "dot grid" or blurred blob.
- **Project visuals are honest.** There are no fabricated product screenshots, fake "live demo" buttons, or source links to repos that don't exist for the three projects below — each one gets a small generative sketch (hand-drawn on canvas) that abstractly represents what the project does, instead of pretending there's a polished screenshot or public repo that doesn't exist.
- **One small border-radius, used consistently** (7px) — not a mix of sharp and `rounded-2xl` everywhere.
- **No invented stats, no fake testimonials, no checkmark bullet lists.** Every claim on the page is something from my actual CV.

## Sections

| Section | What's in it |
|---|---|
| Hero | Name, role, a one-paragraph introduction, portrait, CTAs |
| About | Short bio — education (Iqra University, previously KIET), freelance background, a bit of personal context |
| Skills | Technical skills grouped by category, as they appear on my CV |
| Experience | Freelance Data Science & ML Developer role (2023–present) and current BSc Computer Science studies at Iqra University (Feb 2025–present) |
| Selected work | Three case studies: AI Workout Recommendation Website, Credit Card Fraud Detection, Face & Mask Detection |
| Contact | Direct contact details + a working form that opens a pre-filled email (no backend needed for a static site) |
| Footer | GitHub, LinkedIn, email, back-to-top |

## Tech

- Semantic HTML5
- CSS3 — custom properties, Grid/Flexbox, `clamp()` for fluid type and spacing, no preprocessor
- Vanilla JavaScript — `IntersectionObserver` for scroll reveals, the Canvas API for the particle background and project sketches, no dependencies
- Google Fonts (Fraunces, Work Sans, IBM Plex Mono)

Everything respects `prefers-reduced-motion`, has visible focus states, a skip-to-content link, and the mobile nav/menu button are fully keyboard- and screen-reader-accessible.

### Why no React/animation library

The internship brief asked specifically for HTML, CSS and JavaScript, and a dependency-free static site is also the simplest thing to open directly in a browser, host on GitHub Pages, or hand over as a plain folder — no `npm install`, no build step, nothing to break.

## Running it locally

It's a static site — open [index.html](index.html) directly, or serve it so the fonts/relative paths behave exactly like production:

```bash
# from this folder
python -m http.server 8080
# then visit http://localhost:8080
```

## Project structure

```
muhammad-tilal-portfolio/
├── index.html
├── assets/
│   ├── css/styles.css
│   ├── js/script.js
│   ├── images/profile.jpg, favicon.svg
│   └── resume/Muhammad_Tilal_Shahzad_Gill_Resume.pdf
├── screenshots/
│   ├── desktop-full-page.png
│   ├── mobile-full-page.png
│   └── sections/
│       ├── desktop/   (01-hero, 02-about, 03-skills, 04-experience, 05-work, 06-contact, 07-footer)
│       └── mobile/    (same breakdown)
└── README.md
```

## Screenshots

One long full-page capture per device, plus a cropped image per section in [screenshots/sections/](screenshots/sections/) for a closer look at each part individually.

**Desktop — full page**
![Desktop screenshot](screenshots/desktop-full-page.png)

**Mobile — full page**
![Mobile screenshot](screenshots/mobile-full-page.png)

## Contact

- Email: talalshahzad00@gmail.com
- GitHub: [github.com/Tilal7](https://github.com/Tilal7)
- LinkedIn: [linkedin.com/in/talal-shahzad-0a8151308](https://www.linkedin.com/in/talal-shahzad-0a8151308)
- Location: Karachi, Pakistan
