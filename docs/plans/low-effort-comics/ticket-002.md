---
id: ticket-002
plan: low-effort-comics
repo: marslabs.dev
phase: 1
status: done
depends_on: [ticket-001]
---

# Gallery and strip detail pages

## Why

With optimized masters and content metadata in place (ticket-001), readers need
a browsable index and a focused reader. The strips are wide 3:1 panels, so the
gallery must keep them readable and the detail page must allow zooming small
dialogue on mobile.

## Scope

**In**

- Add `/low-effort-comics/` (gallery): halftone hero with dynamic strip/cast
  counts, featured strip full width, two-column grid for the remaining strips,
  cast CTA and `No. NN` labels.
- Add `/low-effort-comics/[slug]/` detail pages: full-width strip, click-to-zoom
  native `<dialog>` lightbox with Esc/backdrop close, cast chips linking to the
  cast page, previous/next navigation and back links.
- Add shared section styles in `src/styles/comics.css` and use Astro `<Image>`
  with WebP `srcset`, lazy loading below the fold, explicit dimensions and
  eager/high-priority loading for above-the-fold strips.
- Keep the section interface and metadata in English.

**Out**

- No character sheets page or site navigation entry (ticket-003).
- No changes to existing site pages or content metrics.

## Acceptance criteria

- [ ] `pnpm exec astro build` emits `dist/low-effort-comics/index.html` and 21 `dist/low-effort-comics/<slug>/index.html` pages.
- [ ] The gallery lists all 21 strips ordered by `order`, with the first one featured and every card linking to its detail page.
- [ ] Detail pages render the title, summary, alt-image strip, cast chips linking to `/low-effort-comics/characters/#<id>` (route lands in ticket-003), and prev/next links where neighbours exist.
- [ ] Clicking the strip opens the zoom dialog and Esc closes it; no console errors.
- [ ] `pnpm lint`, `pnpm typecheck` and `pnpm perf` are green.

## Verification

```
pnpm lint && pnpm typecheck
# expect: green

pnpm exec astro build
# expect: green, 22 comics routes generated

ls dist/low-effort-comics/*/index.html | wc -l
# expect: 21 strip pages (+ characters once ticket-003 lands)

pnpm perf
# expect: FCP/CLS within budget on `/` and the blog post
```

Manual check: open `/low-effort-comics/`, click a strip, click the image to
open the lightbox and press Esc. Capture desktop/mobile screenshots under the
ignored `screenshots/` folder.

## Regression risk and rollback

- **Risk**: oversized images could hurt LCP/CLS on the new section. Only the
  above-the-fold strip is eager, every image has explicit dimensions, and
  responsive WebP sizes are emitted. The existing route budget is checked by
  `pnpm perf`.
- **Rollback**: `git revert <commit>` removes the two pages and
  `src/styles/comics.css`; ticket-001 stays valid.

## Result

- Added `src/pages/low-effort-comics/index.astro` (halftone hero with dynamic
  21 strips / 6 character sheets counts, featured `No. 01` strip, two-column
  grid for the remaining 20, cast CTA) and
  `src/pages/low-effort-comics/[slug].astro` (strip reader with click-to-zoom
  `<dialog>`, cast chips, prev/next navigation and back links). Cast chips point
  to `/low-effort-comics/characters/#<id>`, which ticket-003 adds.
- Added shared styles in `src/styles/comics.css` (halftone dots, stats,
  card image hover, lightbox dialog, reduced-motion overrides).
- Images use Astro `<Image format="webp">` with width presets `[640, 1280, 2172]`
  for strips, explicit `width`/`height`, eager/high priority above the fold and
  lazy loading elsewhere.
- Verification: `pnpm lint`, `pnpm typecheck`, `pnpm exec astro build`
  (22 comics routes: gallery + 21 strip pages) and `pnpm perf` green (FCP 72 ms
  / 56 ms, CLS 0.0000). Playwright checks on desktop, light theme, mobile and
  the zoom dialog reported no console errors; `dialog.open` was true after
  click and false after Escape. Screenshots saved under ignored
  `screenshots/low-effort-comics-*.png`.
