import type { APIRoute } from 'astro';
import { COMICS, type Comic, getComicsByReadingOrder } from '../../../../lib/comics';
import { detectComicPanels } from '../../../../lib/panels';
import { renderSocialImage, type SocialImageVariant } from '../../../../lib/social-images';

interface ShareImageProps {
  comic: Comic;
  variant: SocialImageVariant;
}

export async function getStaticPaths() {
  const comics = await getComicsByReadingOrder();
  const paths: Array<{ params: { slug: string; variant: string }; props: ShareImageProps }> = [];

  for (const comic of comics) {
    const baseVariants: SocialImageVariant[] = ['horizontal', 'portrait', 'story'];
    for (const variant of baseVariants) {
      paths.push({ params: { slug: comic.id, variant }, props: { comic, variant } });
    }

    const layout = await detectComicPanels(comic.id);
    if (layout.reliable && layout.panels.length >= 2) {
      for (let index = 1; index <= layout.panels.length; index++) {
        const variant: SocialImageVariant = `panel-${index}`;
        paths.push({ params: { slug: comic.id, variant }, props: { comic, variant } });
      }
    }
  }

  return paths;
}

export const GET: APIRoute = async ({ props }) => {
  const { comic, variant } = props as ShareImageProps;
  const image = await renderSocialImage({
    comicId: comic.id,
    title: comic.data.title,
    order: comic.data.order,
    variant,
  });
  const body = new Uint8Array(image);
  // Static builds render hundreds of sharp pipelines sequentially; release the
  // native buffers between routes when the build runs with --expose-gc.
  (globalThis as { gc?: () => void }).gc?.();

  return new Response(body, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'Content-Disposition': `inline; filename="${COMICS.series
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}-${comic.id}-${variant}.jpg"`,
    },
  });
};
