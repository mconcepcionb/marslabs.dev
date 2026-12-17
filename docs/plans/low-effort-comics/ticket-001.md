---
id: ticket-001
plan: low-effort-comics
repo: marslabs.dev
phase: 1
status: done
depends_on: []
---

# WebP import pipeline and content model

## Why

Low Effort Comics starts as 21 PNG strips and 6 character sheets (~85 MB) in a
local folder. Git needs small, optimized derivatives, while the full-resolution
originals must be kept locally without being versioned. The site also needs a
typed content model that ties each markdown entry to its optimized image and
cast members.

## Scope

**In**

- Copy the original PNGs to `sources/low-effort-comics/{comics,characters}/`
  and ignore `sources/` in `.gitignore` and `.dockerignore`.
- Add `scripts/import-comics.mjs` and the `pnpm comics:import` script, using
  `sharp` to convert each marked source to a WebP master in
  `src/assets/comics/` (strips) or `src/assets/comics/characters/`. It reads
  the original filename from the `source:` frontmatter field, skips unchanged
  files and accepts `--force`.
- Add the `comics` and `comicCharacters` collections to
  `src/content.config.ts` and 21 strip + 6 character markdown entries with
  English titles, summaries, alt text, order, cast links and source filenames.
- Add `src/lib/comics.ts` with typed image lookups via `import.meta.glob` and
  responsive width presets.
- Commit the generated WebP masters (27 files, ~13.6 MB), not the PNG originals.

**Out**

- No pages, components, styles or navigation entries (tickets 002 and 003).
- No changes to existing collections or images.
- No automated image quality tests.

## Acceptance criteria

- [ ] `git check-ignore sources/low-effort-comics/comics` reports the directory as ignored, and no PNG under `sources/` is tracked.
- [ ] `pnpm comics:import` regenerates the 27 WebP masters from `sources/`, reports `0 convertido(s), 27 sin cambios` on a second run, and `--force` reconverts all.
- [ ] `getCollection('comics')` returns 21 entries and `getCollection('comicCharacters')` returns 6 with all required fields.
- [ ] Every referenced source exists under `sources/low-effort-comics/` and every markdown `id` has a matching WebP master.
- [ ] `pnpm lint` and `pnpm typecheck` are green.

## Verification

```
git check-ignore sources/low-effort-comics/comics
# expect: sources/low-effort-comics/comics

pnpm comics:import
# expect: [comics] 0 convertido(s), 27 sin cambios

ls src/assets/comics/*.webp | wc -l
# expect: 21

ls src/assets/comics/characters/*.webp | wc -l
# expect: 6

pnpm lint && pnpm typecheck
# expect: green
```

## Regression risk and rollback

- **Risk**: a missing source or a stale markdown `source:` value makes the
  import fail with an explicit error naming the file. The generated WebP masters
  are committed, so builds never depend on `sources/` being present.
- **Rollback**: `git revert <commit>` removes the collections, script, metadata
  and WebP masters; existing collections are untouched.

## Result

- Copied the 22 comic PNGs (including the unreferenced `(1)` duplicate) and 6
  character sheet PNGs to `sources/low-effort-comics/`, ignored in `.gitignore`
  and `.dockerignore`.
- Added `scripts/import-comics.mjs` (`pnpm comics:import`), reading `source:`
  from each markdown entry and writing WebP quality 82 (effort 6) to
  `src/assets/comics/<id>.webp` or `src/assets/comics/characters/<id>.webp`.
  Skips outputs newer than their source unless `--force`; adds `sharp` 0.35.4
  as a devDependency.
- Added `comics` (21 markdown entries) and `comicCharacters` (6 markdown
  entries) collections with English titles, summaries, alt text, order, cast
  links and source filenames, plus `src/lib/comics.ts` image lookups and
  responsive width presets.
- Verification: second `pnpm comics:import` run reported
  `0 convertido(s), 27 sin cambios`; `git check-ignore sources/low-effort-comics/comics`
  returned the directory; 21 strip + 6 character WebP masters total 13.6 MB;
  `pnpm lint` and `pnpm typecheck` green.
