import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { detectComicPanels, type PanelRect } from './panels';

// Build generates hundreds of images in one process; do not retain decoded
// operation caches between strips.
sharp.cache(false);

export type SocialImageVariant = 'horizontal' | 'portrait' | 'story' | `panel-${number}`;

export interface SocialImageInput {
  comicId: string;
  title: string;
  order: number;
  variant: SocialImageVariant;
}

const PAPER_RGB = { r: 244, g: 237, b: 225, alpha: 1 };
const INK = '#2b1c12';
const GOLD = '#7a4b12';
const RUST = '#b23f12';
const MUTED = '#6d5b4a';
const MONO = "'DejaVu Sans Mono', 'Courier New', monospace";
const SERIF = "'DejaVu Serif', Georgia, 'Times New Roman', serif";

const inputCache = new Map<string, Promise<Buffer>>();

const comicInput = (comicId: string): Promise<Buffer> => {
  const cached = inputCache.get(comicId);
  if (cached) return cached;
  const pending = readFile(path.join(process.cwd(), 'src', 'assets', 'comics', `${comicId}.webp`));
  inputCache.set(comicId, pending);
  return pending;
};

const escapeXml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const fitTitleSize = (title: string, maxWidth: number, maxSize: number): number => {
  let size = maxSize;
  while (size > 24 && title.length * size * 0.56 > maxWidth) size -= 1;
  return size;
};

interface OverlayOptions {
  width: number;
  height: number;
  title: string;
  order: number;
  headerBaseline: number;
  headerRuleY: number;
  titleBaseline: number;
  titleSize: number;
  footerRuleY: number;
  footerBaseline: number;
  slideLabel?: string;
  placements: Placement[];
}

interface Placement {
  buffer: Buffer;
  left: number;
  top: number;
  width: number;
  height: number;
}

const buildOverlay = ({
  width,
  height,
  title,
  order,
  headerBaseline,
  headerRuleY,
  titleBaseline,
  titleSize,
  footerRuleY,
  footerBaseline,
  slideLabel,
  placements,
}: OverlayOptions): string => {
  const margin = 48;
  const right = width - margin;
  const orderLabel = slideLabel ? `NO. ${order} · ${slideLabel}` : `NO. ${order}`;
  const panelFrames = placements
    .map(
      (panel) =>
        `<rect x="${panel.left - 1}" y="${panel.top - 1}" width="${panel.width + 2}" height="${panel.height + 2}" fill="none" stroke="${INK}" stroke-opacity="0.26" stroke-width="1"/>`,
    )
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <text x="${margin}" y="${headerBaseline}" font-family="${MONO}" font-size="17" letter-spacing="3" fill="${GOLD}">LOW EFFORT COMICS</text>
    <text x="${right}" y="${headerBaseline}" text-anchor="end" font-family="${MONO}" font-size="18" letter-spacing="1" fill="${RUST}">${escapeXml(orderLabel)}</text>
    <line x1="${margin}" y1="${headerRuleY}" x2="${right}" y2="${headerRuleY}" stroke="${INK}" stroke-opacity="0.22" stroke-width="1"/>
    <text x="${margin}" y="${titleBaseline}" font-family="${SERIF}" font-size="${titleSize}" font-weight="600" fill="${INK}">${escapeXml(title)}</text>
    ${panelFrames}
    <line x1="${margin}" y1="${footerRuleY}" x2="${right}" y2="${footerRuleY}" stroke="${INK}" stroke-opacity="0.22" stroke-width="1"/>
    <text x="${margin}" y="${footerBaseline}" font-family="${MONO}" font-size="15" letter-spacing="2" fill="${GOLD}">THE VIBE-SUMMONER</text>
    <text x="${right}" y="${footerBaseline}" text-anchor="end" font-family="${MONO}" font-size="14" letter-spacing="0.5" fill="${MUTED}">marslabs.dev/low-effort-comics/</text>
  </svg>`;
};

const compose = async (
  width: number,
  height: number,
  title: string,
  order: number,
  layout: Omit<OverlayOptions, 'width' | 'height' | 'title' | 'order' | 'placements'>,
  placements: Placement[],
): Promise<Buffer> => {
  const overlay = buildOverlay({ ...layout, width, height, title, order, placements });
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: PAPER_RGB,
    },
  })
    .composite([
      ...placements.map((panel) => ({
        input: panel.buffer,
        left: panel.left,
        top: panel.top,
      })),
      { input: Buffer.from(overlay), left: 0, top: 0 },
    ])
    .jpeg({ quality: 84 })
    .toBuffer();
};

const extractPanel = async (
  input: Buffer,
  panel: PanelRect,
  width: number,
  height: number,
): Promise<Buffer> =>
  sharp(input)
    .extract({
      left: panel.left,
      top: panel.top,
      width: panel.width,
      height: panel.height,
    })
    .resize({ width, height, fit: 'fill' })
    .png()
    .toBuffer();

const supportsPortraitGrid = (panels: PanelRect[]): boolean =>
  panels.length === 3 &&
  panels.every((panel) => {
    const ratio = panel.width / panel.height;
    return ratio >= 0.55 && ratio <= 1.8;
  });

const renderHorizontal = async (input: SocialImageInput, source: Buffer): Promise<Buffer> => {
  const width = 1200;
  const height = 675;
  const { data: strip, info } = await sharp(source)
    .resize({ width: 1120, height: 384, fit: 'inside' })
    .png()
    .toBuffer({ resolveWithObject: true });
  const left = Math.round((width - info.width) / 2);
  const top = 146 + Math.round((384 - info.height) / 2);

  return compose(
    width,
    height,
    input.title,
    input.order,
    {
      headerBaseline: 56,
      headerRuleY: 74,
      titleBaseline: 122,
      titleSize: fitTitleSize(input.title, 1104, 42),
      footerRuleY: 582,
      footerBaseline: 612,
    },
    [{ buffer: strip, left, top, width: info.width, height: info.height }],
  );
};

interface VerticalCardOptions {
  width: number;
  height: number;
  boxTop: number;
  boxHeight: number;
  headerBaseline: number;
  headerRuleY: number;
  titleBaseline: number;
  titleMaxSize: number;
  footerRuleY: number;
  footerBaseline: number;
}

const renderFullStripCard = async (
  input: SocialImageInput,
  source: Buffer,
  options: VerticalCardOptions,
): Promise<Buffer> => {
  const maxWidth = options.width - 96;
  const { data: strip, info } = await sharp(source)
    .resize({ width: maxWidth, height: options.boxHeight, fit: 'inside' })
    .png()
    .toBuffer({ resolveWithObject: true });
  const placements: Placement[] = [
    {
      buffer: strip,
      left: Math.round((options.width - info.width) / 2),
      top: options.boxTop + Math.round((options.boxHeight - info.height) / 2),
      width: info.width,
      height: info.height,
    },
  ];

  return compose(
    options.width,
    options.height,
    input.title,
    input.order,
    {
      headerBaseline: options.headerBaseline,
      headerRuleY: options.headerRuleY,
      titleBaseline: options.titleBaseline,
      titleSize: fitTitleSize(input.title, maxWidth, options.titleMaxSize),
      footerRuleY: options.footerRuleY,
      footerBaseline: options.footerBaseline,
    },
    placements,
  );
};

const renderStacked = async (
  input: SocialImageInput,
  source: Buffer,
  options: VerticalCardOptions & { gap: number },
): Promise<Buffer> => {
  const layout = await detectComicPanels(input.comicId);
  const panels = layout.reliable ? layout.panels : [];
  if (panels.length === 0) return renderFullStripCard(input, source, options);

  const maxWidth = options.width - 96;
  const totalRatio = panels.reduce((sum, panel) => sum + panel.height / panel.width, 0);
  const gapsHeight = options.gap * (panels.length - 1);
  const panelWidth = Math.min(maxWidth, Math.floor((options.boxHeight - gapsHeight) / totalRatio));
  const heights = panels.map((panel) => Math.round((panelWidth * panel.height) / panel.width));
  const totalHeight = heights.reduce((sum, value) => sum + value, 0) + gapsHeight;
  let y = options.boxTop + Math.round((options.boxHeight - totalHeight) / 2);
  const left = Math.floor((options.width - panelWidth) / 2);
  const placements: Placement[] = [];

  for (let index = 0; index < panels.length; index++) {
    const panel = panels[index];
    const panelHeight = heights[index];
    const buffer = await extractPanel(source, panel, panelWidth, panelHeight);
    placements.push({ buffer, left, top: y, width: panelWidth, height: panelHeight });
    y += panelHeight + options.gap;
  }

  return compose(
    options.width,
    options.height,
    input.title,
    input.order,
    {
      headerBaseline: options.headerBaseline,
      headerRuleY: options.headerRuleY,
      titleBaseline: options.titleBaseline,
      titleSize: fitTitleSize(input.title, maxWidth, options.titleMaxSize),
      footerRuleY: options.footerRuleY,
      footerBaseline: options.footerBaseline,
    },
    placements,
  );
};

const renderPortrait = async (input: SocialImageInput, source: Buffer): Promise<Buffer> => {
  const width = 1080;
  const height = 1350;
  const layout = await detectComicPanels(input.comicId);
  const panels = layout.reliable ? layout.panels : [];
  const maxWidth = width - 96;
  const boxTop = 168;
  const boxHeight = 1048;
  const placements: Placement[] = [];
  const overlay = {
    headerBaseline: 64,
    headerRuleY: 86,
    titleBaseline: 136,
    titleSize: fitTitleSize(input.title, maxWidth, 40),
    footerRuleY: 1244,
    footerBaseline: 1278,
  };

  if (panels.length === 0) {
    return renderFullStripCard(input, source, {
      width,
      height,
      boxTop,
      boxHeight,
      headerBaseline: overlay.headerBaseline,
      headerRuleY: overlay.headerRuleY,
      titleBaseline: overlay.titleBaseline,
      titleMaxSize: 40,
      footerRuleY: overlay.footerRuleY,
      footerBaseline: overlay.footerBaseline,
    });
  }

  if (supportsPortraitGrid(panels)) {
    const gap = 22;
    const ratios = panels.map((panel) => panel.width / panel.height);
    const topRowRatio = Math.max(1 / ratios[0], 1 / ratios[1]);
    const bottomRowRatio = 1 / ratios[2];
    const panelWidth = Math.min(
      Math.floor((maxWidth - gap) / 2),
      Math.floor((boxHeight - gap) / (topRowRatio + bottomRowRatio)),
    );
    const heights = ratios.map((ratio) => Math.round(panelWidth / ratio));
    const topRowHeight = Math.max(heights[0], heights[1]);
    const totalHeight = topRowHeight + gap + heights[2];
    const startY = boxTop + Math.round((boxHeight - totalHeight) / 2);
    const rowLeft = Math.floor((width - (panelWidth * 2 + gap)) / 2);
    const positions = [
      { left: rowLeft, top: startY },
      { left: rowLeft + panelWidth + gap, top: startY },
      {
        left: Math.floor((width - panelWidth) / 2),
        top: startY + topRowHeight + gap,
      },
    ];
    for (let index = 0; index < panels.length; index++) {
      const buffer = await extractPanel(source, panels[index], panelWidth, heights[index]);
      placements.push({
        buffer,
        left: positions[index].left,
        top: positions[index].top,
        width: panelWidth,
        height: heights[index],
      });
    }
  } else {
    const gap = 18;
    const totalRatio = panels.reduce((sum, panel) => sum + panel.height / panel.width, 0);
    const panelWidth = Math.min(
      maxWidth,
      Math.floor((boxHeight - gap * (panels.length - 1)) / totalRatio),
    );
    const heights = panels.map((panel) => Math.round((panelWidth * panel.height) / panel.width));
    const totalHeight = heights.reduce((sum, value) => sum + value, 0) + gap * (panels.length - 1);
    let y = boxTop + Math.round((boxHeight - totalHeight) / 2);
    const left = Math.floor((width - panelWidth) / 2);
    for (let index = 0; index < panels.length; index++) {
      const buffer = await extractPanel(source, panels[index], panelWidth, heights[index]);
      placements.push({ buffer, left, top: y, width: panelWidth, height: heights[index] });
      y += heights[index] + gap;
    }
  }

  return compose(width, height, input.title, input.order, overlay, placements);
};

const renderStory = async (input: SocialImageInput, source: Buffer): Promise<Buffer> =>
  renderStacked(input, source, {
    width: 1080,
    height: 1920,
    boxTop: 222,
    boxHeight: 1460,
    gap: 20,
    headerBaseline: 112,
    headerRuleY: 134,
    titleBaseline: 190,
    titleMaxSize: 46,
    footerRuleY: 1728,
    footerBaseline: 1764,
  });

const renderCarouselPanel = async (
  input: SocialImageInput,
  source: Buffer,
  panelNumber: number,
): Promise<Buffer> => {
  const layout = await detectComicPanels(input.comicId);
  const panel = layout.panels[panelNumber - 1];
  if (!panel) throw new Error(`Panel ${panelNumber} is not available for "${input.comicId}".`);

  const width = 1080;
  const height = 1350;
  const boxTop = 166;
  const boxHeight = 1050;
  const maxWidth = width - 96;
  const scale = Math.min(maxWidth / panel.width, boxHeight / panel.height);
  const targetWidth = Math.round(panel.width * scale);
  const targetHeight = Math.round(panel.height * scale);
  const buffer = await extractPanel(source, panel, targetWidth, targetHeight);
  const placements: Placement[] = [
    {
      buffer,
      left: Math.floor((width - targetWidth) / 2),
      top: boxTop + Math.round((boxHeight - targetHeight) / 2),
      width: targetWidth,
      height: targetHeight,
    },
  ];

  return compose(
    width,
    height,
    input.title,
    input.order,
    {
      headerBaseline: 64,
      headerRuleY: 86,
      titleBaseline: 136,
      titleSize: fitTitleSize(input.title, maxWidth, 40),
      footerRuleY: 1244,
      footerBaseline: 1278,
      slideLabel: `${panelNumber}/${layout.panels.length}`,
    },
    placements,
  );
};

export const renderSocialImage = async (input: SocialImageInput): Promise<Buffer> => {
  const source = await comicInput(input.comicId);
  if (input.variant === 'horizontal') return renderHorizontal(input, source);
  if (input.variant === 'portrait') return renderPortrait(input, source);
  if (input.variant === 'story') return renderStory(input, source);
  if (input.variant.startsWith('panel-')) {
    const panelNumber = Number(input.variant.slice('panel-'.length));
    if (!Number.isInteger(panelNumber) || panelNumber < 1) {
      throw new Error(`Unknown social image variant "${input.variant}".`);
    }
    return renderCarouselPanel(input, source, panelNumber);
  }
  throw new Error(`Unknown social image variant "${input.variant}".`);
};
