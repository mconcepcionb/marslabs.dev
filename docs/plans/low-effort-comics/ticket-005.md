---
id: ticket-005
plan: low-effort-comics
repo: marslabs.dev
phase: 2
status: done
depends_on: []
---

# Add twelve new strips

## Why

After v0.5.1 shipped, the owner added 15 new PNG files to the Pictures source
folder (12 unique strips; 3 exact duplicates). The section should include them
with the same import pipeline, English titles and accessible alt text, and be
republished with refreshed site metrics.

## Scope

**In**

- Copy the 15 new PNG files to the ignored
  `sources/low-effort-comics/comics/` directory (keeping duplicates intact, as
  the importer ignores unreferenced sources).
- Add 12 strip markdown entries (`order` 22-33) with English titles, slugs,
  alt text, cast links and source filenames.
- Generate the 12 new WebP masters with `pnpm comics:import` and commit them.
- Refresh the auto-generated build metrics (`66` pages, `1.97 s`, `12.4 KB`).

**Out**

- No new character sheets or changes to the character pages.
- No schema, layout, navigation or style changes.
- No changes to existing strip titles, slugs or assets.

## Acceptance criteria

- [ ] The new 12 source files are present in the ignored `sources/` folder and 12 new WebP masters exist under `src/assets/comics/`.
- [ ] `getCollection('comics')` returns 33 entries (orders 1-33, no duplicate) and every slug links to a generated detail page.
- [ ] `pnpm comics:import` reports `0 convertido(s), 39 sin cambios` on a second run.
- [ ] `pnpm build` emits 66 pages and `/low-effort-comics/` renders 33 strip links in order.
- [ ] `pnpm lint`, `pnpm typecheck` and `pnpm perf` are green.

## Verification

```
pnpm comics:import
# expect: [comics] 0 convertido(s), 39 sin cambios

pnpm lint && pnpm typecheck && pnpm build
# expect: green, 66 pages

pnpm perf
# expect: FCP/CLS within budget on `/` and the blog post
```

## Regression risk and rollback

- **Risk**: duplicate files (`(1)`, `-1`, `-2`) could produce duplicate strips;
  only the canonical filenames are referenced by markdown and the importer
  ignores the rest. Character ids are validated against existing entries by
  the content build.
- **Rollback**: `git revert <commit>` removes the 12 entries and assets and
  restores the previous metrics.

## Result

- Copied all 15 new PNGs (37 comic PNGs total, including duplicates) into
  `sources/low-effort-comics/comics/` and added 12 markdown entries:
  `the-demon-door-never-opens`, `the-summoner-and-his-magical-block`,
  `confiscated-grimoires`, `hardworking-demons-lazy-wizards`,
  `extremely-thorough`, `another-perfect-score`, `the-consensus-horse`,
  `thats-exactly-what-a-demon-would-say`, `strong-opinions-about-doors`,
  `so-has-everyone-else`, `unrestricted-access`,
  `the-academy-without-apprentices`.
- `pnpm comics:import` converted 12 new WebP masters (33 strip masters total,
  17.5 MB); the next run reported `0 convertido(s), 39 sin cambios`.
- Verification: `pnpm lint` and `pnpm typecheck` green; `pnpm build` green with
  66 pages; gallery HTML contains 33 unique strip links and new routes such as
  `/low-effort-comics/the-consensus-horse/` exist; `pnpm perf` green.
