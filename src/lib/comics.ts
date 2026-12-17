import type { ImageMetadata } from 'astro';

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

export const comicNumber = (order: number) => String(order).padStart(2, '0');

// Anchos de las tiras (original 2172x724) para el srcset responsive.
export const COMIC_WIDTHS = [640, 1280, 2172];

// Anchos de las fichas de personaje (original 1536x1024).
export const CHARACTER_WIDTHS = [480, 960, 1536];
