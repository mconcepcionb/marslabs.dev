---
id: ticket-007
plan: low-effort-comics
repo: marslabs.dev
phase: 4
status: done
depends_on: []
---

# Add three strips and two character sheets

## Why

The owner added three new strips and two new character model sheets to the
Pictures source folder. The section should include them with the same import
pipeline, English titles/names and accessible alt text, then be republished
with refreshed metrics.

## Scope

**In**

- Copy the new originals into `sources/low-effort-comics/{comics,characters}/`
  (ignored).
- Add 3 strip entries (orders 36-38): `who-approved-the-construction`,
  `did-a-demon-write-your-application`, `lets-rebuild-it-in-oxidum`.
- Add 2 character entries (orders 13-14): `apprentice`, `royal-inspector`.
- Generate the 5 new WebP masters with `pnpm comics:import` and commit them.
- Refresh generated build metrics (`71` pages, `2.96 s`, `12.6 KB`).

**Out**

- No schema, layout, navigation or style changes.
- No changes to existing strips, characters or titles.

## Acceptance criteria

- [ ] `/low-effort-comics/` links 38 strips and the three new strip pages exist.
- [ ] `/low-effort-comics/characters/` renders 14 character cards including The Apprentice and The Royal Inspector.
- [ ] `pnpm comics:import` reports `0 convertido(s), 52 sin cambios` on a second run (38 strip + 14 character sources).
- [ ] `pnpm build` emits 71 pages; `pnpm lint`, `pnpm typecheck` and `pnpm perf` are green.

## Verification

```
pnpm comics:import
# expect: [comics] 0 convertido(s), 52 sin cambios

pnpm lint && pnpm typecheck && pnpm build
# expect: green, 71 pages

pnpm perf
# expect: FCP/CLS within budget on `/` and the blog post
```

## Regression risk and rollback

- **Risk**: accented source filenames must match the markdown `source:` values;
  the generator resolved the exact names from the source directory and the
  importer fails loudly on a mismatch.
- **Rollback**: `git revert <commit>` removes the new entries/assets and
  restores previous metrics.

## Result

- Copied 3 new comic PNGs and 2 new character PNGs into the ignored
  `sources/` tree. `pnpm comics:import` converted 5 new WebP masters; the
  second run reported `0 convertido(s), 52 sin cambios`.
- Added `who-approved-the-construction` (Royal Inspector with the
  Vibe-Summoner), `did-a-demon-write-your-application` (the Apprentice and the
  Vibe-Summoner) and `lets-rebuild-it-in-oxidum` (Klawdok and the
  Vibe-Summoner), plus the Apprentice and Royal Inspector sheets.
- Verification: `pnpm lint` and `pnpm typecheck` green; `pnpm build` green with
  71 pages; gallery HTML links 38 strips; characters HTML has 14 cards; all
  three new strip routes exist; `pnpm perf` green (FCP 68 ms / 56 ms,
  CLS 0.0000).
