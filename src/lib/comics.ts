import { type CollectionEntry, getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';

// Low Effort Comics es el sello editorial; The Vibe-Summoner es la serie.
export const COMICS = {
  publisher: 'Low Effort Comics',
  series: 'The Vibe-Summoner',
  tagline: 'A webcomic about demons, dungeons and questionable engineering practices.',
  premise:
    "A medieval world discovers that summoning demons is easier than learning a profession. Things go about as well as you'd expect.",
  aiNote: 'An AI-assisted webcomic published by Mars Labs.',
  basePath: '/low-effort-comics',
  siteUrl: 'https://marslabs.dev',
  feedPath: '/low-effort-comics/rss.xml',
  randomPath: '/low-effort-comics/random/',
} as const;

// Los masters WebP de src/assets/comics/ se generan con `pnpm comics:import`
// a partir de los originales ignorados de sources/low-effort-comics/. El id de
// cada ficha de contenido es el nombre del archivo.
const comicImages = import.meta.glob<ImageMetadata>('/src/assets/comics/*.webp', {
  eager: true,
  import: 'default',
});

const characterImages = import.meta.glob<ImageMetadata>('/src/assets/comics/characters/*.webp', {
  eager: true,
  import: 'default',
});

export const comicImage = (id: string): ImageMetadata => {
  const image = comicImages[`/src/assets/comics/${id}.webp`];
  if (!image) {
    throw new Error(`Falta src/assets/comics/${id}.webp. Ejecuta \`pnpm comics:import\`.`);
  }
  return image;
};

export const characterImage = (id: string): ImageMetadata => {
  const image = characterImages[`/src/assets/comics/characters/${id}.webp`];
  if (!image) {
    throw new Error(
      `Falta src/assets/comics/characters/${id}.webp. Ejecuta \`pnpm comics:import\`.`,
    );
  }
  return image;
};

// Anchos de las tiras (original 2172x724) para el srcset responsive.
export const COMIC_WIDTHS = [640, 1280, 2172];

// Anchos de las fichas de personaje (original 1536x1024).
export const CHARACTER_WIDTHS = [480, 960, 1536];

export type Comic = CollectionEntry<'comics'>;
export type ComicCharacter = CollectionEntry<'comicCharacters'>;

export const absoluteUrl = (path: string): string => new URL(path, COMICS.siteUrl).href;

export const comicPath = (comic: Comic): string => `${COMICS.basePath}/${comic.id}/`;
export const characterPath = (character: ComicCharacter): string =>
  `${COMICS.basePath}/characters/${character.id}/`;
export const randomComicPath = (excludeId?: string): string =>
  excludeId ? `${COMICS.randomPath}?not=${encodeURIComponent(excludeId)}` : COMICS.randomPath;

export const comicNumber = (comic: Comic): string => `No. ${comic.data.order}`;

const comicDateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export const formatComicDate = (date: Date): string => comicDateFormatter.format(date);

export const comicDateAttr = (comic: Comic): string => comic.data.date.toISOString().slice(0, 10);

export const comicMetaDescription = (comic: Comic): string =>
  `${comic.data.title} — The Vibe-Summoner, comic ${comicNumber(comic)}. ${comic.data.alt}`;

// El orden narrativo lo marca `order`; la fecha solo desempata publicaciones.
const sortComicsOldest = (comics: Comic[]): Comic[] =>
  [...comics].sort(
    (a, b) => a.data.date.valueOf() - b.data.date.valueOf() || a.data.order - b.data.order,
  );

export const sortComicsNewest = (comics: Comic[]): Comic[] => sortComicsOldest(comics).reverse();

export async function getComics(): Promise<Comic[]> {
  return sortComicsOldest(await getCollection('comics'));
}

export async function getComicsNewest(): Promise<Comic[]> {
  return sortComicsNewest(await getCollection('comics'));
}

export async function getCharacters(): Promise<ComicCharacter[]> {
  const characters = await getCollection('comicCharacters');
  return characters.sort((a, b) => a.data.order - b.data.order);
}
