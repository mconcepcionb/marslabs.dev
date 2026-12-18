# Publishing a strip or character

Everything on the site is derived from the two Astro content collections, so
publishing touches only the new content entry and its source artwork.

## New strip

1. Put the original PNG in the git-ignored `sources/low-effort-comics/comics/`.
2. Add `src/content/comics/<slug>.md`:

   ```yaml
   ---
   title: "Strip title"
   alt: "Descriptive three-panel summary for screen readers and the comic image."
   # description: "Optional spoiler-free summary for search and social previews."
   order: 56
   readingOrder: 56 # canonical reading position; decimals allow inserting between strips
   date: 2026-12-18
   characters: ["vibe-summoner", "imp"] # ids from src/content/comic-characters/
   topics: ["engineering", "model-behavior"] # slugs from src/content/topics/
   source: "Original file name.png"
   # transcript: | # optional; leave out when no dialogue transcript exists
   #   Panel 1: ...
   ---
   ```

3. Run `pnpm comics:import` to create `src/assets/comics/<slug>.webp`, then
   `pnpm build`.

`order` is the publication sequence / printed comic number, `readingOrder` is
the independent canonical reading position used by First/Previous/Next/Last,
`date` is the ISO publication date (and RSS order), and the markdown file name
is the permanent URL slug. `alt` stays descriptive for accessibility;
`description` is optional, and when omitted the search/social description falls
back to the title and the series premise. The landing page, comic navigation,
sharing links, archive (reading order by default, publication order still
available), RSS feed, sitemap, canonical/Open Graph/Twitter metadata, topics,
character appearances and related strips are generated from this entry.

Topics are a controlled taxonomy in `src/content/topics/*.md`; each strip must
reference at least one existing topic slug. Narrative arcs live in
`src/content/arcs/*.md` and reference stable comic ids (not `order` or
`readingOrder`), so strips can be added, reopened or reordered without renaming
assets. A strip can belong to zero or more arcs; arc membership and internal
order come only from the arc file.

## New character

1. Put the portrait PNG in `sources/low-effort-comics/characters/`.
2. Add `src/content/comic-characters/<id>.md` with `name`, `description`
   (short line for the directory), `alt`, `order`, `source` and `bio` (full
   biography for the character page).
3. Reference the same `<id>` in the `characters` array of each strip it appears
   in, then run `pnpm comics:import` and `pnpm build`.

Character pages, the cast list on comic pages and the "Appears in" lists on
character pages are derived automatically; no separate index needs editing.
The homepage "Selected strips" list and the About text live in
`src/data/low-effort-comics.ts`. Open Graph JPEG images (1200×630) are generated
automatically for every strip at build time.
