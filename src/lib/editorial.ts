import { type CollectionEntry, getCollection } from 'astro:content';
import { COMICS, type Comic, getComicsByReadingOrder } from './comics';

export type Topic = CollectionEntry<'topics'>;
type NarrativeArc = CollectionEntry<'arcs'>;

export interface ResolvedArc {
  id: string;
  data: NarrativeArc['data'];
  strips: Comic[];
}

export interface ArcPosition {
  arc: ResolvedArc;
  index: number;
  total: number;
  prev?: Comic;
  next?: Comic;
}

export const topicPath = (topic: Pick<Topic, 'id'> | string): string =>
  `${COMICS.basePath}/topics/${typeof topic === 'string' ? topic : topic.id}/`;

export const arcPath = (arc: Pick<ResolvedArc, 'id'> | string): string =>
  `${COMICS.basePath}/arcs/${typeof arc === 'string' ? arc : arc.id}/`;

export async function getTopics(): Promise<Topic[]> {
  const topics = await getCollection('topics');
  return topics.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

const resolveArcs = (defs: NarrativeArc[], comics: Comic[]): ResolvedArc[] => {
  const byId = new Map(comics.map((comic) => [comic.id, comic]));
  return [...defs]
    .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
    .map((def) => {
      const seen = new Set<string>();
      const strips = def.data.strips.map((id) => {
        const comic = byId.get(id);
        if (!comic) {
          throw new Error(`Narrative arc "${def.id}" references unknown comic "${id}".`);
        }
        if (seen.has(id)) {
          throw new Error(`Narrative arc "${def.id}" references comic "${id}" more than once.`);
        }
        seen.add(id);
        return comic;
      });
      return { id: def.id, data: def.data, strips };
    });
};

export async function getArcs(): Promise<ResolvedArc[]> {
  const [defs, comics] = await Promise.all([getCollection('arcs'), getComicsByReadingOrder()]);
  return resolveArcs(defs, comics);
}

export async function getEditorialData(): Promise<{
  comics: Comic[];
  topics: Topic[];
  arcs: ResolvedArc[];
}> {
  const [comics, topics, defs] = await Promise.all([
    getComicsByReadingOrder(),
    getTopics(),
    getCollection('arcs'),
  ]);
  const validTopics = new Set(topics.map((topic) => topic.id));
  for (const comic of comics) {
    for (const topic of comic.data.topics) {
      if (!validTopics.has(topic)) {
        throw new Error(`Comic "${comic.id}" references unknown topic "${topic}".`);
      }
    }
  }
  return { comics, topics, arcs: resolveArcs(defs, comics) };
}

export const topicsForComic = (comic: Comic, topics: Topic[]): Topic[] => {
  const ids = new Set(comic.data.topics);
  return topics.filter((topic) => ids.has(topic.id));
};

export const arcsForComic = (comic: Comic, arcs: ResolvedArc[]): ArcPosition[] => {
  const positions: ArcPosition[] = [];
  for (const arc of arcs) {
    const index = arc.strips.findIndex((strip) => strip.id === comic.id);
    if (index === -1) continue;
    positions.push({
      arc,
      index,
      total: arc.strips.length,
      prev: arc.strips[index - 1],
      next: arc.strips[index + 1],
    });
  }
  return positions;
};

const PROTAGONIST_ID = 'vibe-summoner';

// Deterministic related strips: explicit arc membership first, then shared
// topics, then non-protagonist cast. The Vibe-Summoner appears in most strips,
// so his presence alone never drives a recommendation.
export const getRelatedComics = (
  comic: Comic,
  comics: Comic[],
  arcs: ResolvedArc[],
  limit = 3,
): Comic[] => {
  const currentArcIds = new Set(
    arcs.filter((arc) => arc.strips.some((strip) => strip.id === comic.id)).map((arc) => arc.id),
  );
  const currentTopics = new Set(comic.data.topics);
  const currentCharacters = new Set(comic.data.characters.filter((id) => id !== PROTAGONIST_ID));

  const scored = comics
    .filter((candidate) => candidate.id !== comic.id)
    .map((candidate) => {
      const sharedArcs = arcs.filter(
        (arc) => currentArcIds.has(arc.id) && arc.strips.some((strip) => strip.id === candidate.id),
      ).length;
      const sharedTopics = candidate.data.topics.filter((topic) => currentTopics.has(topic)).length;
      const sharedCharacters = candidate.data.characters.filter(
        (id) => id !== PROTAGONIST_ID && currentCharacters.has(id),
      ).length;
      return {
        comic: candidate,
        score: sharedArcs * 100 + sharedTopics * 12 + sharedCharacters * 2,
      };
    })
    .filter((item) => item.score > 0);

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      Math.abs(a.comic.data.readingOrder - comic.data.readingOrder) -
        Math.abs(b.comic.data.readingOrder - comic.data.readingOrder) ||
      a.comic.data.readingOrder - b.comic.data.readingOrder,
  );

  const picked = scored.slice(0, limit).map((item) => item.comic);
  if (picked.length < limit) {
    const taken = new Set([comic.id, ...picked.map((item) => item.id)]);
    const fallback = comics
      .filter((candidate) => !taken.has(candidate.id))
      .sort(
        (a, b) =>
          Math.abs(a.data.readingOrder - comic.data.readingOrder) -
            Math.abs(b.data.readingOrder - comic.data.readingOrder) ||
          a.data.readingOrder - b.data.readingOrder,
      );
    picked.push(...fallback.slice(0, limit - picked.length));
  }
  return picked;
};
