---
id: ticket-004
plan: low-effort-comics
repo: marslabs.dev
phase: 1
status: done
depends_on: []
---

# Trim the section to titles and comics

## Why

After v0.5.0 shipped, the owner asked to drop the introduction texts: the
section should show just the comic titles and the artwork, without taglines,
summaries, stats, roles or descriptive blurbs. The invented copy was not
wanted even though it was accurate.

## Scope

**In**

- Gallery: keep the section title, the link to character sheets, and a uniform
  grid of all 21 strips with their titles underneath. Remove the hero eyebrow,
  tagline, stats, CTA, featured treatment, numbering, summaries and "Read
  strip" labels.
- Strip page: keep the back link, title, strip with zoom and previous/next
  title links. Remove numbering, summary, zoom caption, "Featuring" chips and
  stacking copy.
- Character sheets page: keep the page title, back link, sheet image and name;
  remove hero copy, roles, summaries and the "Appears in" chip wall.
- Content model: drop `summary` from `comics` and `role`/`summary` from
  `comicCharacters` frontmatter and Zod schemas. Keep `alt` for accessibility.
- Shared CSS: remove the now-unused halftone and stats rules.

**Out**

- No changes to images, routes, navigation or ordering.
- No change to accessible `alt` text (not rendered visibly).

## Acceptance criteria

- [ ] `/low-effort-comics/` renders only the title, character-sheets link, 21 strips and 21 strip titles; no summary, stats or hero paragraph remains in `dist/low-effort-comics/index.html`.
- [ ] Strip pages show back link, title, strip, zoom and prev/next titles; no summary paragraph remains.
- [ ] `/low-effort-comics/characters/` shows only the title, back link, 6 sheets and 6 names.
- [ ] Content collections accept the trimmed frontmatter (21 comics, 6 characters).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm build` and `pnpm perf` are green.

## Verification

```
pnpm lint && pnpm typecheck && pnpm build
# expect: green, 54 pages

rg -c 'summary|Featured strip|New strips whenever' dist/low-effort-comics/index.html
# expect: 0 matches

pnpm perf
# expect: FCP/CLS within budget
```

## Regression risk and rollback

- **Risk**: removing schema fields could break pages that still read them;
  `astro check` and the build catch any stale reference. Routes and image
  widths are unchanged, so performance and links stay stable.
- **Rollback**: `git revert <commit>` restores the copy and schema fields.

## Result

- Rewrote the gallery, strip detail and character sheets pages to render only
  titles and artwork plus navigation links (back link, character sheets link,
  prev/next title links, zoom).
- Removed `summary` from all 21 comic entries, `role`/`summary` from all 6
  character entries and the matching Zod fields in `src/content.config.ts`;
  removed the unused `comicNumber` helper and hero/stats CSS.
- Verification: `pnpm lint`, `pnpm typecheck`, `pnpm build` green (54 pages);
  `pnpm perf` green (FCP 60 ms / 44 ms, CLS 0.0000); Playwright screenshots on
  desktop, light theme and mobile show titles and strips only with no console
  errors.
