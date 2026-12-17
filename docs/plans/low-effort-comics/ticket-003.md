---
id: ticket-003
plan: low-effort-comics
repo: marslabs.dev
phase: 1
status: planned
depends_on: [ticket-002]
---

# Character sheets and navigation entry

## Why

The 6 character model sheets are part of the comic's world and make the cast
browsable. The section also needs an entry point in the site navigation so
visitors can discover it from any page.

## Scope

**In**

- Add `/low-effort-comics/characters/`: hero with back link, grid of the 6
  character sheets ordered by `order`, each with name, role, summary and
  "Appears in" chips linking to the matching strips, plus anchor ids for deep
  links from strip detail pages.
- Add `{ href: '/low-effort-comics', label: 'Comics' }` to the shared `nav` in
  `src/layouts/Layout.astro` (desktop and mobile menus derive from it).
- Verify the full section builds and passes the existing gates.

**Out**

- No new metadata or image changes beyond what ticket-001 already provides.
- No footer copy changes beyond the nav entry.
- No changes to the home page hero, projects, services or blog.

## Acceptance criteria

- [ ] `/low-effort-comics/characters/` lists 6 character sheets with working anchor ids (`vibe-summoner`, `imp`, `klawdok`, `dypsekh`, `astralith`, `high-bishop`).
- [ ] Each card links to the strips where the character appears and every link resolves to a built page.
- [ ] Desktop and mobile navigation show `Comics` linking to `/low-effort-comics`.
- [ ] Full build emits 54 pages; `pnpm lint`, `pnpm typecheck` and `pnpm perf` are green.
- [ ] No console errors on the gallery, detail, zoom dialog or cast page in desktop and mobile screenshots.

## Verification

```
pnpm lint && pnpm typecheck && pnpm build
# expect: green, 54 pages

ls dist/low-effort-comics/characters/index.html
# expect: exists

rg -o 'href="/low-effort-comics"' dist/index.html
# expect: at least one nav link

pnpm perf
# expect: FCP/CLS within budget
```

## Regression risk and rollback

- **Risk**: the extra nav item could crowd the header on narrow viewports; the
  existing mobile menu handles it and the desktop nav is hidden below `sm`.
  Character links are generated from the same collection, so a renamed slug
  fails visibly at build/typecheck.
- **Rollback**: `git revert <commit>` removes the characters page and nav entry;
  the gallery/detail pages from ticket-002 remain buildable.

## Result

Pending.
