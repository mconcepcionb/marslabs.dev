---
id: ticket-008
plan: low-effort-comics
repo: marslabs.dev
phase: 5
status: done
depends_on: []
---

# Add seven strips and two character sheets

## Why

The owner added seven new strips and two new character model sheets to the
Pictures source folder. The section should include them with the same import
pipeline, English titles/names and accessible alt text, then be republished
with refreshed metrics.

## Scope

**In**

- Copy the new originals into `sources/low-effort-comics/{comics,characters}/`
  (ignored).
- Add 7 strip entries (orders 39-45): `redacted-by-demons`,
  `forbidden-artifact-98-confidence`, `technically-valid`,
  `of-course-yours-would-be-better`, `i-hate-bad-architects`, `i-repair-them`,
  `the-cleanup-fee`.
- Add 2 character entries (orders 15-16): `jevon-the-bounded`,
  `master-architect`.
- Generate the 9 new WebP masters with `pnpm comics:import` and commit them.
- Refresh generated build metrics (`78` pages, `4.87 s`, `12.8 KB`).

**Out**

- No schema, layout, navigation or style changes.
- No changes to existing strips, characters or titles.

## Acceptance criteria

- [ ] `/low-effort-comics/` links 45 strips and the seven new strip pages exist.
- [ ] `/low-effort-comics/characters/` renders 16 character cards including Jevon the Bounded and The Master Architect.
- [ ] `pnpm comics:import` reports `0 convertido(s), 61 sin cambios` on a second run (45 strip + 16 character sources).
- [ ] `pnpm build` emits 78 pages; `pnpm lint`, `pnpm typecheck` and `pnpm perf` are green.

## Verification

```
pnpm comics:import
# expect: [comics] 0 convertido(s), 61 sin cambios

pnpm lint && pnpm typecheck && pnpm build
# expect: green, 78 pages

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

- Copied 7 new comic PNGs and 2 new character PNGs into the ignored
  `sources/` tree. `pnpm comics:import` converted 9 new WebP masters; the
  second run reported `0 convertido(s), 61 sin cambios`.
- Added the seven strips (`Redacted by Demons`, `Forbidden Artifact, 98%
  Confidence`, `Technically Valid`, `Of Course Yours Would Be Better`,
  `I Hate Bad Architects`, `I Repair Them`, `The Cleanup Fee`) and the Jevon
  the Bounded and The Master Architect sheets.
- Verification: `pnpm lint` and `pnpm typecheck` green; `pnpm build` green with
  78 pages; gallery HTML links 45 strips; characters HTML has 16 cards; all
  seven new strip routes exist; `pnpm perf` green (FCP 64 ms / 60 ms,
  CLS 0.0000).
