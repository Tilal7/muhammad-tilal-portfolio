# Content guide

All professional content lives in `src/data/*.ts`, separate from the components that render it. This doc says where each fact came from, and — importantly — what still needs the site owner's sign-off before this goes live.

## Source of truth

Everything in `src/data/personal.ts`, `experience.ts`, `projects.ts`, and `skills.ts` is taken directly from `legacy-v1/assets/resume/Muhammad_Tilal_Shahzad_Gill_Resume.pdf` and the root-level `Muhammad_Tilal_Software_Developer_ATS-CV.pdf`, cross-checked against the existing v1 site's copy and its git history (`legacy-v1/`, commits on `main`). Nothing was invented: no employers, qualifications, clients, metrics, accuracy numbers, or outcomes beyond what those two documents state.

Deliberately **not** carried over from the CV: the phone number. A `main`-branch commit ("Add LinkedIn, clarify email-draft button, remove phone number everywhere") removed it from the public v1 site on purpose — that decision is preserved here.

## Needs verification before publishing

**The "Language Data & Transcription" section** (`src/data/content.ts`, `language` export) is the one section where the brief asked for detail (a specific platform, e.g. CrowdGen/Appen, with dates and responsibilities) that could not be verified from any available record — not the CV, not the existing site, not the repo's git history. Per your own instruction during this build ("generic truthful description, no fabricated specifics"), it currently describes the _capability_ only: Urdu/Punjabi audio transcription, transcript review, linguistic quality checking, following project-specific guidelines — with no named platform, employer, or date range.

**Before this goes live**, decide one of:

1. Leave it as the generic capability description (safe, already shipped this way).
2. Supply the verified platform name, project name, and dates, and edit `src/data/content.ts` directly.

## Where each section's content comes from

| Section                     | File                   | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero statement, positioning | `personal.ts`          | `heroStatement` and `positioning` are original copy written for this rebuild, in the spirit of the brief's suggested lines, not pulled verbatim from the CV.                                                                                                                                                                                                                                                                                                                                         |
| About narrative             | `content.ts` (`about`) | Rewritten as prose from the same facts v1's About section stated (Iqra/KIET, freelance since 2023, Head Boy/football captain) — no new facts added.                                                                                                                                                                                                                                                                                                                                                  |
| Capabilities                | `skills.ts`            | Directly from the CV's "Technical Skills" block, regrouped into five categories per the brief's suggestion (frontend, backend, data, ML/CV, engineering & delivery) rather than the CV's original four groupings.                                                                                                                                                                                                                                                                                    |
| Projects                    | `projects.ts`          | The three CV-listed projects. `links` intentionally has `status: 'unavailable'` or `'conceptual'` for all three — a `main`-branch commit explicitly removed inaccurate GitHub links for these, and no verified repo/demo URL exists, so none is invented here. The `pipeline` arrays (e.g. "Transaction data → Preprocessing → Feature engineering → Classification → Evaluation") are this rebuild's own conceptual simplification of each approach, clearly labelled as conceptual in the UI copy. |
| Experience timeline         | `experience.ts`        | Freelance role (2023–present) and both universities, with the exact date ranges from the CV. No employer, project, or certification beyond what the CV states.                                                                                                                                                                                                                                                                                                                                       |
| Contact links               | `personal.ts`          | Email, GitHub, and LinkedIn URLs carried over unchanged from the current live v1 site — these were already verified in earlier work on that site (see the `main` branch commit that added the LinkedIn link).                                                                                                                                                                                                                                                                                        |

## Updating content

- **New project:** add an entry to the `projects` array in `src/data/projects.ts` (see `Project` type in `types.ts`) — title, problem, contribution, approach, stack, pipeline steps, limitations, and link status. `Work.tsx` picks it up automatically; no JSX changes needed.
- **New timeline entry:** add to `timeline` in `src/data/experience.ts`.
- **New skill/category:** add to `skillGroups` in `src/data/skills.ts` — `Capabilities.tsx`'s network diagram and tab list both size themselves from this array's length automatically.
- **Replacing the portrait:** overwrite `public/images/profile.jpg` (keep it square, ideally higher resolution than the current 400×400 source — see `README.md`'s known limitations). Update the `width`/`height` attributes on the `<img>` in `src/sections/Hero.tsx` if the aspect ratio changes.
- **Replacing the résumé:** overwrite `public/documents/Muhammad_Tilal_Shahzad_Gill_Resume.pdf`, keeping the same filename (referenced from `personal.ts`), or update `personal.resumePath` if the filename changes.
- **Updating the OG/social preview image:** edit `scripts/og-template.html`, then run `node scripts/generate-og-image.mjs` to regenerate `public/images/og-image.png`.
