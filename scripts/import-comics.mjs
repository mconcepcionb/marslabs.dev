// Import de Low Effort Comics: convierte los PNG originales de
// `sources/low-effort-comics/` (ignorado por git) en masters WebP optimizados
// dentro de `src/assets/comics/`, que es lo que se versiona y consume Astro.
//
// Cada ficha de contenido (`src/content/comics/*.md` y
// `src/content/comic-characters/*.md`) declara su archivo original en
// `source:`. El `id` del fichero markdown es el nombre del WebP generado.
//
//   pnpm comics:import            -> convierte lo que falte o haya cambiado
//   pnpm comics:import -- --force -> reconvierte todo
import { mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcesDir = path.join(root, 'sources', 'low-effort-comics');
const force = process.argv.includes('--force');

const COLLECTIONS = [
  {
    contentDir: path.join(root, 'src', 'content', 'comics'),
    sourceDir: path.join(sourcesDir, 'comics'),
    outDir: path.join(root, 'src', 'assets', 'comics'),
  },
  {
    contentDir: path.join(root, 'src', 'content', 'comic-characters'),
    sourceDir: path.join(sourcesDir, 'characters'),
    outDir: path.join(root, 'src', 'assets', 'comics', 'characters'),
  },
];

const formatKB = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

const sourceOf = (markdown) => {
  const match = markdown.match(/^source:\s*(.+)$/m);
  if (!match) return null;
  return match[1].trim().replace(/^(['"])(.*)\1$/, '$2');
};

const log = (msg) => console.log(`[comics] ${msg}`);

async function main() {
  let converted = 0;
  let skipped = 0;

  for (const { contentDir, sourceDir, outDir } of COLLECTIONS) {
    let entries;
    try {
      entries = (await readdir(contentDir)).filter((f) => f.endsWith('.md'));
    } catch {
      continue;
    }

    await mkdir(outDir, { recursive: true });

    for (const entry of entries) {
      const id = entry.replace(/\.md$/, '');
      const source = sourceOf(await readFile(path.join(contentDir, entry), 'utf8'));
      if (!source) {
        log(`sin "source" en ${entry}, se omite`);
        skipped += 1;
        continue;
      }

      const input = path.join(sourceDir, source);
      const output = path.join(outDir, `${id}.webp`);

      let srcStat;
      try {
        srcStat = await stat(input);
      } catch {
        throw new Error(`no existe el original "${source}" para ${entry} (${input})`);
      }

      if (!force) {
        try {
          const outStat = await stat(output);
          if (outStat.mtimeMs >= srcStat.mtimeMs) {
            skipped += 1;
            continue;
          }
        } catch {}
      }

      await sharp(input)
        .rotate()
        .webp({ quality: 82, effort: 6 })
        .toFile(output);

      const outStat = await stat(output);
      converted += 1;
      log(
        `${id}.webp <-- ${source}  (${formatKB(srcStat.size)} -> ${formatKB(outStat.size)})`,
      );
    }
  }

  log(`${converted} convertido(s), ${skipped} sin cambios`);
}

main().catch((err) => {
  console.error(`[comics] ${err.message}`);
  process.exit(1);
});
