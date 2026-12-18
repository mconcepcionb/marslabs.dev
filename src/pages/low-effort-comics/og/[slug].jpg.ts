import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { COMICS, type Comic, getComicsByReadingOrder } from '../../../lib/comics';

const WIDTH = 1200;
const HEIGHT = 630;
const IMAGE_MAX_WIDTH = 1104;
const IMAGE_MAX_HEIGHT = 380;
const IMAGE_TOP = 166;

interface OgProps {
  comic: Comic;
  readingPosition: number;
  total: number;
}

const escapeXml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export async function getStaticPaths() {
  const comics = await getComicsByReadingOrder();
  return comics.map((comic, index) => ({
    params: { slug: comic.id },
    props: {
      comic,
      readingPosition: index + 1,
      total: comics.length,
    },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { comic, readingPosition, total } = props as OgProps;
  const comicFile = path.join(process.cwd(), 'src', 'assets', 'comics', `${comic.id}.webp`);
  const input = await readFile(comicFile);

  const { data: strip, info } = await sharp(input)
    .resize({
      width: IMAGE_MAX_WIDTH,
      height: IMAGE_MAX_HEIGHT,
      fit: 'inside',
    })
    .png()
    .toBuffer({ resolveWithObject: true });

  const stripLeft = Math.round((WIDTH - info.width) / 2);
  const stripTop = IMAGE_TOP + Math.round((IMAGE_MAX_HEIGHT - info.height) / 2);
  const title = comic.data.title;
  const titleSize = title.length > 36 ? 38 : 42;

  const mono = "'DejaVu Sans Mono', 'Courier New', monospace";
  const serif = "'DejaVu Serif', Georgia, 'Times New Roman', serif";

  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <text x="48" y="66" font-family="${mono}" font-size="17" letter-spacing="3" fill="#7a4b12">LOW EFFORT COMICS</text>
    <text x="1152" y="66" text-anchor="end" font-family="${mono}" font-size="19" letter-spacing="1" fill="#b23f12">NO. ${comic.data.order}</text>
    <line x1="48" y1="84" x2="1152" y2="84" stroke="#2b1c12" stroke-opacity="0.22" stroke-width="1"/>
    <text x="48" y="138" font-family="${serif}" font-size="${titleSize}" font-weight="600" fill="#2b1c12">${escapeXml(title)}</text>
    <rect x="${stripLeft - 1}" y="${stripTop - 1}" width="${info.width + 2}" height="${info.height + 2}" fill="none" stroke="#2b1c12" stroke-opacity="0.25" stroke-width="1"/>
    <line x1="48" y1="578" x2="1152" y2="578" stroke="#2b1c12" stroke-opacity="0.22" stroke-width="1"/>
    <text x="48" y="603" font-family="${mono}" font-size="15" letter-spacing="2" fill="#7a4b12">${escapeXml(COMICS.series.toUpperCase())}</text>
    <text x="1152" y="603" text-anchor="end" font-family="${mono}" font-size="13" letter-spacing="1.5" fill="#6d5b4a">READING ${String(readingPosition).padStart(2, '0')} / ${total}</text>
  </svg>`;

  const image = await sharp({
    create: {
      width: WIDTH,
      height: HEIGHT,
      channels: 4,
      background: { r: 244, g: 237, b: 225, alpha: 1 },
    },
  })
    .composite([
      { input: strip, left: stripLeft, top: stripTop },
      { input: Buffer.from(overlay), left: 0, top: 0 },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': 'image/jpeg' },
  });
};
