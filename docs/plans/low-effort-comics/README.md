# Low Effort Comics section

Add **Low Effort Comics**, an English-language section of Mars Labs for the
AI-made one-page fantasy strips, with optimized images, a gallery, strip detail
pages, character sheets and a navigation entry.

- **Spec**: this plan.
- **Context**: the 21 PNG strips and 6 character sheets in
  `C:\Users\Usuario\Pictures\low effort comics` (~85 MB), the Astro content
  collections in `src/content.config.ts`, the existing Mars Labs design tokens
  (`src/styles/global.css`) and the performance gate in `scripts/perf-budget.mjs`.
- **Repo**: `marslabs.dev` only.

## Why

The strips are finished artwork but only exist as ~4 MB PNGs. Publishing them
needs optimized web derivatives, per-strip metadata (titles, summaries, alt
text, cast), a gallery and reader that work on mobile, a cast page from the
character sheets, and an entry point from the site navigation. The originals
must stay out of git while the optimized masters are versioned.

## Non-goals

- No CMS, admin UI or editing workflow; content is markdown plus generated WebP
  masters.
- No changes to the blog, projects, services or home page content.
- No redesign of the Mars Labs identity; the section reuses its tokens and
  fonts.
- No deployment or infrastructure changes.
- No OpenGraph image generation, analytics events or comments.

## Phases

| Phase | Name           | Tickets                | Release tag |
| ----- | -------------- | ---------------------- | ----------- |
| 1     | Comics section | ticket-001, ticket-002, ticket-003 | v0.5.0      |
| 2     | New strips     | ticket-005                         | v0.5.2      |
| 3     | More content   | ticket-006                         | v0.5.3      |
| 4     | More content   | ticket-007                         | v0.5.4      |
| 5     | More content   | ticket-008                         | v0.5.5      |

## Tickets

| Id         | Title                                   | Repo        | Phase | Finding | Depends on  | Status  |
| ---------- | --------------------------------------- | ----------- | ----- | ------- | ----------- | ------- |
| ticket-001 | WebP import pipeline and content model  | marslabs.dev | 1    | -       | -           | done    |
| ticket-002 | Gallery and strip detail pages          | marslabs.dev | 1    | -       | ticket-001  | done    |
| ticket-003 | Character sheets and navigation entry   | marslabs.dev | 1    | -       | ticket-002  | done    |
| ticket-004 | Trim section to titles and comics       | marslabs.dev | 1    | -       | -           | done    |
| ticket-005 | Add twelve new strips                    | marslabs.dev | 2    | -       | -           | done    |
| ticket-006 | Add two strips and six character sheets  | marslabs.dev | 3    | -       | -           | done    |
| ticket-007 | Add three strips and two character sheets | marslabs.dev | 4    | -       | -           | done    |
| ticket-008 | Add seven strips and two character sheets | marslabs.dev | 5    | -       | -           | done    |

## Risk

- **Image weight**: the PNG sources are ~85 MB and cannot be committed raw.
  Source originals live in the git/docker-ignored `sources/` directory; only
  the WebP masters (~13.6 MB) are versioned, and Astro emits responsive
  `srcset` variants at build time.
- **Transient links**: tickets 002 and 003 land sequentially, so the gallery's
  cast links only resolve after ticket-003. The final state has no dead links.
- **Regression**: existing pages must keep the FCP/CLS budget. Verification uses
  `pnpm lint`, `pnpm typecheck`, `pnpm build` and `pnpm perf` before publish.

## End state

`/low-effort-comics/` shows the 45 strips in English with their titles in a
grid, each strip has a zoomable detail page with prev/next title links,
`/low-effort-comics/characters/` shows the 16 character sheets, and the main
navigation links to the section. `pnpm comics:import` can regenerate the WebP
masters from the ignored sources at any time.
