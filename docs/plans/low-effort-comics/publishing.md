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
   order: 46
   date: 2026-12-17
   characters: ["vibe-summoner", "imp"] # ids from src/content/comic-characters/
   source: "Original file name.png"
   # transcript: | # optional; leave out when no dialogue transcript exists
   #   Panel 1: ...
   ---
   ```

3. Run `pnpm comics:import` to create `src/assets/comics/<slug>.webp`, then
   `pnpm build`.

`order` is the reading order / comic number, `date` is the ISO publication
date, and the markdown file name is the permanent URL slug. `alt` stays
descriptive for accessibility; `description` is optional, and when omitted the
search/social description falls back to the title and the series premise. The
landing page, comic navigation, sharing links, archive, RSS feed, sitemap,
canonical/Open Graph/Twitter metadata and character appearances are generated
from this entry.

## New character

1. Put the model sheet PNG in `sources/low-effort-comics/characters/`.
2. Add `src/content/comic-characters/<id>.md` with `name`, `alt`, `order` and
   `source`.
3. Reference the same `<id>` in the `characters` array of each strip it appears
   in, then run `pnpm comics:import` and `pnpm build`.

Character pages, the cast list on comic pages and the "Appears in" lists on
character pages are derived automatically; no separate index needs editing.
