---
id: ticket-006
plan: low-effort-comics
repo: marslabs.dev
phase: 3
status: done
depends_on: []
---

# Add two strips and six character sheets

## Why

The owner added two new comic strips and six new character model sheets to the
Pictures source folder. The gallery and cast page should include them, with the
same import pipeline, English titles/names and accessible alt text, then be
republished with refreshed metrics.

## Scope

**In**

- Copy the new originals into `sources/low-effort-comics/{comics,characters}/`
  (ignored).
- Add 2 strip entries (orders 34-35): `the-most-powerful-answer` and
  `for-press-releases`.
- Add 6 character entries (orders 7-12): `gaia-v`, `selene-v`, `hyperion-v`,
  `haikuron-vi`, `sonneth-vi`, `opus-magnus-vi`.
- Generate the 8 new WebP masters with `pnpm comics:import` and commit them.
- Refresh generated build metrics (`68` pages, `2.78 s`, `12.5 KB`).

**Out**

- No schema, layout, navigation or style changes.
- No changes to existing strips, characters or titles.

## Acceptance criteria

- [ ] The two new strip pages exist and `/low-effort-comics/` links 35 strips.
- [ ] `/low-effort-comics/characters/` renders 12 character cards with the new names.
- [ ] `pnpm comics:import` reports `0 convertido(s), 47 sin cambios` on a second run (35 strip + 12 character sources).
- [ ] `pnpm build` emits 68 pages; `pnpm lint`, `pnpm typecheck` and `pnpm perf` are green.

## Verification

```
pnpm comics:import
# expect: [comics] 0 convertido(s), 47 sin cambios

pnpm lint && pnpm typecheck && pnpm build
# expect: green, 68 pages

pnpm perf
# expect: FCP/CLS within budget on `/` and the blog post
```

## Regression risk and rollback

- **Risk**: accented source filenames must match the markdown `source:` value
  byte for byte; the importer fails loudly if not. New character ids are only
  referenced by the two new strips and validated at build time.
- **Rollback**: `git revert <commit>` removes the new entries/assets and
  restores previous metrics.

## Result

- Copied the 2 new comic PNGs and 6 new character PNGs to the ignored
  `sources/` tree. `pnpm comics:import` converted 8 new WebP masters (35 strip +
  12 character masters); the second run reported `0 convertido(s), 47 sin cambios`.
- Added `the-most-powerful-answer` (`Aperta Daemonica`, cast includes the new
  siblings Gaia V, Selene V and Hyperion V) and `for-press-releases` (Klawdok,
  bishop and summoner), plus the six new character sheets.
- Verification: `pnpm lint`, `pnpm typecheck`, `pnpm build` green (68 pages);
  gallery HTML links 35 strips; characters HTML has 12 cards; both new strip
  routes exist; `pnpm perf` green (FCP 64 ms / 56 ms, CLS 0.0000).
