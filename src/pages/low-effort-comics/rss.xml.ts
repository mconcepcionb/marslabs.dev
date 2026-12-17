import type { APIRoute } from 'astro';
import {
  absoluteUrl,
  COMICS,
  comicImage,
  comicMetaDescription,
  comicNumber,
  comicPath,
  getComicsNewest,
} from '../../lib/comics';

const escapeXml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const cdata = (value: string): string =>
  `<![CDATA[${value.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`;

export const GET: APIRoute = async () => {
  const comics = await getComicsNewest();
  const latest = comics[0];
  const siteUrl = absoluteUrl(`${COMICS.basePath}/`);
  const feedUrl = absoluteUrl(COMICS.feedPath);

  const items = comics
    .map((comic) => {
      const image = comicImage(comic.id);
      const link = absoluteUrl(comicPath(comic));
      const imageUrl = absoluteUrl(image.src);
      const title = `${comic.data.title} — ${COMICS.series} ${comicNumber(comic)}`;
      const alt = escapeXml(comic.data.alt);
      const editorialDescription = escapeXml(comicMetaDescription(comic));
      const description = cdata(
        `<p>${editorialDescription}</p><p><img src="${escapeXml(imageUrl)}" alt="${alt}" width="${image.width}" height="${image.height}" /></p>`,
      );

      return [
        '    <item>',
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${comic.data.date.toUTCString()}</pubDate>`,
        `      <description>${description}</description>`,
        `      <media:content url="${escapeXml(imageUrl)}" medium="image" type="image/webp" width="${image.width}" height="${image.height}" />`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(`${COMICS.series} — ${COMICS.publisher}`)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(`${COMICS.tagline} ${COMICS.premise}`)}</description>
    <language>en</language>
    <lastBuildDate>${latest.data.date.toUTCString()}</lastBuildDate>
    <image>
      <url>${escapeXml(absoluteUrl(comicImage(latest.id).src))}</url>
      <title>${escapeXml(`${COMICS.series} — ${COMICS.publisher}`)}</title>
      <link>${escapeXml(siteUrl)}</link>
    </image>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
