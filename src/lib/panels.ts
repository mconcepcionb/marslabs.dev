import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export interface PanelRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PanelLayout {
  width: number;
  height: number;
  panels: PanelRect[];
  reliable: boolean;
}

const layoutCache = new Map<string, Promise<PanelLayout>>();

const luminance = (r: number, g: number, b: number): number => 0.299 * r + 0.587 * g + 0.114 * b;

const mergeRuns = (values: number[], maxGap = 4): Array<[number, number]> => {
  const runs: Array<[number, number]> = [];
  let start: number | null = null;
  let previous: number | null = null;

  for (const value of values) {
    if (start === null || previous === null) {
      start = value;
      previous = value;
    } else if (value <= previous + maxGap) {
      previous = value;
    } else {
      runs.push([start, previous]);
      start = value;
      previous = value;
    }
  }
  if (start !== null && previous !== null) runs.push([start, previous]);
  return runs;
};

interface PixelStats {
  bright: number;
  std: number;
}

const isGutter = (stats: PixelStats): boolean => stats.bright > 0.85 && stats.std < 35;

const analyzePanels = (
  width: number,
  height: number,
  data: Buffer,
  channels: number,
): PanelLayout => {
  const columnStats: PixelStats[] = [];
  for (let x = 0; x < width; x++) {
    let sum = 0;
    let sumSq = 0;
    let bright = 0;
    for (let y = 0; y < height; y++) {
      const i = (y * width + x) * channels;
      const l = luminance(data[i], data[i + 1], data[i + 2]);
      sum += l;
      sumSq += l * l;
      if (l > 205) bright++;
    }
    const mean = sum / height;
    columnStats.push({
      bright: bright / height,
      std: Math.sqrt(Math.max(0, sumSq / height - mean * mean)),
    });
  }

  let contentLeft = 0;
  while (contentLeft < width && isGutter(columnStats[contentLeft])) contentLeft++;
  let contentRight = width - 1;
  while (contentRight > contentLeft && isGutter(columnStats[contentRight])) contentRight--;

  const contentWidth = contentRight - contentLeft + 1;
  const rowStats: PixelStats[] = [];
  for (let y = 0; y < height; y++) {
    let sum = 0;
    let sumSq = 0;
    let bright = 0;
    for (let x = contentLeft; x <= contentRight; x++) {
      const i = (y * width + x) * channels;
      const l = luminance(data[i], data[i + 1], data[i + 2]);
      sum += l;
      sumSq += l * l;
      if (l > 205) bright++;
    }
    const mean = sum / contentWidth;
    rowStats.push({
      bright: bright / contentWidth,
      std: Math.sqrt(Math.max(0, sumSq / contentWidth - mean * mean)),
    });
  }

  let contentTop = 0;
  while (contentTop < height && isGutter(rowStats[contentTop])) contentTop++;
  let contentBottom = height - 1;
  while (contentBottom > contentTop && isGutter(rowStats[contentBottom])) contentBottom--;

  const rowCandidates: number[] = [];
  for (let y = contentTop; y <= contentBottom; y++) {
    if (isGutter(rowStats[y])) rowCandidates.push(y);
  }
  const horizontalRuns = mergeRuns(rowCandidates).filter(([start, end]) => {
    const runHeight = end - start + 1;
    return (
      runHeight >= 2 &&
      runHeight <= height * 0.08 &&
      start > contentTop + height * 0.08 &&
      end < contentBottom - height * 0.08
    );
  });

  const rowBands: Array<{ top: number; bottom: number }> = [];
  let rowCursor = contentTop;
  for (const [start, end] of horizontalRuns) {
    if (start - 1 >= rowCursor) rowBands.push({ top: rowCursor, bottom: start - 1 });
    rowCursor = end + 1;
  }
  if (rowCursor <= contentBottom) rowBands.push({ top: rowCursor, bottom: contentBottom });

  const panels: PanelRect[] = [];
  for (const band of rowBands) {
    const bandHeight = band.bottom - band.top + 1;
    const bandColumns: PixelStats[] = [];
    for (let x = contentLeft; x <= contentRight; x++) {
      let sum = 0;
      let sumSq = 0;
      let bright = 0;
      for (let y = band.top; y <= band.bottom; y++) {
        const i = (y * width + x) * channels;
        const l = luminance(data[i], data[i + 1], data[i + 2]);
        sum += l;
        sumSq += l * l;
        if (l > 205) bright++;
      }
      const mean = sum / bandHeight;
      bandColumns.push({
        bright: bright / bandHeight,
        std: Math.sqrt(Math.max(0, sumSq / bandHeight - mean * mean)),
      });
    }

    let bandLeft = contentLeft;
    while (bandLeft <= contentRight && isGutter(bandColumns[bandLeft - contentLeft])) bandLeft++;
    let bandRight = contentRight;
    while (bandRight >= bandLeft && isGutter(bandColumns[bandRight - contentLeft])) bandRight--;

    const bandWidth = bandRight - bandLeft + 1;
    const columnCandidates: number[] = [];
    for (let x = bandLeft; x <= bandRight; x++) {
      if (isGutter(bandColumns[x - contentLeft])) columnCandidates.push(x);
    }
    const verticalRuns = mergeRuns(columnCandidates).filter(([start, end]) => {
      const runWidth = end - start + 1;
      return (
        runWidth >= 2 &&
        runWidth <= width * 0.05 &&
        start > bandLeft + bandWidth * 0.08 &&
        end < bandRight - bandWidth * 0.08
      );
    });

    let columnCursor = bandLeft;
    for (const [start, end] of verticalRuns) {
      if (start - 1 >= columnCursor) {
        panels.push({
          left: columnCursor,
          top: band.top,
          width: start - columnCursor,
          height: bandHeight,
        });
      }
      columnCursor = end + 1;
    }
    if (columnCursor <= bandRight) {
      panels.push({
        left: columnCursor,
        top: band.top,
        width: bandRight - columnCursor + 1,
        height: bandHeight,
      });
    }
  }

  const totalArea = width * height;
  const geometricallyValid =
    panels.length >= 1 &&
    panels.length <= 6 &&
    panels.every(
      (panel) =>
        panel.width >= width * 0.08 &&
        panel.height >= height * 0.08 &&
        panel.width * panel.height >= totalArea * 0.04,
    );
  // A very wide strip with a single detected panel usually means the gutter
  // detection failed; do not offer unreliable carousel splits in that case.
  const reliable = geometricallyValid && (panels.length > 1 || width / height <= 1.8);

  return {
    width,
    height,
    panels: reliable ? panels : [],
    reliable,
  };
};

export const detectComicPanels = (comicId: string): Promise<PanelLayout> => {
  const cached = layoutCache.get(comicId);
  if (cached) return cached;

  const pending = (async () => {
    const comicFile = path.join(process.cwd(), 'src', 'assets', 'comics', `${comicId}.webp`);
    const input = await readFile(comicFile);
    const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
    return analyzePanels(info.width, info.height, data, info.channels);
  })();

  layoutCache.set(comicId, pending);
  return pending;
};
