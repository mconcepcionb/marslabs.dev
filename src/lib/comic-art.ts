// Artwork installed from the Low Effort Comics web asset pack. Files live in
// public/low-effort-comics/ and are referenced by the same slugs as the content
// collections (arcs, topics) and the site's theme state (light / dark ink).

const ART_BASE = '/low-effort-comics';

export const BRAND_ART = {
  publisher: {
    ivory: `${ART_BASE}/brand/logo-low-effort-ivory.webp`,
    black: `${ART_BASE}/brand/logo-low-effort-black.webp`,
    width: 1536,
    height: 756,
  },
  series: {
    ivory: `${ART_BASE}/brand/logo-vibe-summoner-ivory.webp`,
    black: `${ART_BASE}/brand/logo-vibe-summoner-black.webp`,
    width: 1536,
    height: 898,
  },
  seal: {
    ivory: `${ART_BASE}/brand/imp-seal-ivory.webp`,
    black: `${ART_BASE}/brand/imp-seal-black.webp`,
    width: 1171,
    height: 1241,
  },
} as const;

export const HOME_HERO = {
  src: `${ART_BASE}/home/hero-summoner-imp.webp`,
  srcset: `${ART_BASE}/home/hero-summoner-imp-960.webp 960w, ${ART_BASE}/home/hero-summoner-imp.webp 1448w`,
  sizes: '(min-width: 860px) 480px, min(430px, calc(100vw - 2rem))',
  width: 1448,
  height: 1086,
  alt: 'The red-hooded Vibe-Summoner proudly conjures a glowing arcane sigil while his small winged Imp stands beside him with a deeply unimpressed look.',
} as const;

export const SOCIAL_OG = {
  path: `${ART_BASE}/social/og-the-vibe-summoner.jpg`,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: 'The Vibe-Summoner wordmark beside the red-hooded summoner and his unimpressed Imp in a candlelit Gothic study.',
} as const;

export const COMIC_FAVICONS = {
  ico: `${ART_BASE}/favicons/favicon.ico`,
  png16: `${ART_BASE}/favicons/imp-16.png`,
  png32: `${ART_BASE}/favicons/imp-32.png`,
  appleTouch: `${ART_BASE}/favicons/imp-180.png`,
} as const;

export const arcCoverSrc = (arcId: string, size: 720 | 1440 = 720): string =>
  `${ART_BASE}/arcs/${arcId}-${size}.webp`;

export const arcCoverSrcSet = (arcId: string): string =>
  `${arcCoverSrc(arcId, 720)} 720w, ${arcCoverSrc(arcId, 1440)} 1440w`;

const ARC_COVER_ALTS: Record<string, string> = {
  'meet-the-demons':
    'The Vibe-Summoner presides over a glowing summoning circle in a dungeon hall while demons emerge from violet mist and his unimpressed Imp watches from the front.',
  'the-economics-of-hell':
    'The Vibe-Summoner calculates expenses beside his Imp in an infernal counting-house, where a brass scale weighs a glowing mana crystal against a heavy ledger and gold coins pile high.',
  'professional-summoning':
    'A master architect and royal inspector study a sprawling dungeon blueprint at a stone drafting table while the Vibe-Summoner smiles confidently nearby.',
  'the-churches-of-hell':
    'A gilded bishop raises his hands in a vast Gothic cathedral amid rival demonic presences, violet candlelight and an enormous glowing solar halo.',
  'the-demon-slop-era':
    'Demons churn out piles of nearly identical gilded paintings and manuscripts in a crowded scriptorium while the Vibe-Summoner admires the output and the Imp looks skeptical.',
  'love-in-the-age-of-hyperion':
    'Two devotees sit back-to-back at opposite ends of a table, absorbed in glowing parchments, while the golden-haloed Hyperion looms behind them.',
  'the-price-of-convenience':
    'The Vibe-Summoner sits idle in an extravagant Gothic study while small demons write, paint and tend the fire around him, and the Imp looks up with quiet empathy.',
};

export const arcCoverAlt = (arcId: string, fallback: string): string =>
  ARC_COVER_ALTS[arcId] ?? fallback;

export const topicIconSrc = (topicId: string): string => `${ART_BASE}/topics/${topicId}.webp`;
