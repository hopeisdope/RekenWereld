#!/usr/bin/env node
/**
 * Verwerkt aangeleverde PNG's (zie PLAN_ART.md, "Verwerken") naar WebP in `src/assets/art/`.
 *
 * Gebruik:  node scripts/art.mjs [--out map] bestand.png ...
 *
 * - De bestandsnaam moet een ArtId zijn (uit `src/missions/art.ts`), of `stijlblad`.
 * - Eerst de transparantiecontrole `scripts/artcheck.py` (Python, Pillow + numpy). Een beeld dat
 *   die niet haalt wordt niet verwerkt; er wordt niets automatisch weggeknipt.
 * - Bijsnijden tot de inhoud, vierkant maken met 6% marge, verkleinen naar 256 px (512 px voor
 *   kaart en verzameling), WebP ≤ 40 KB (kwaliteit zakt stapsgewijs tot dat lukt).
 * - `stijlblad` (bewust niet transparant): alleen verkleinen naar `art/stijlblad.webp`
 *   (1024 px, ≤ 150 KB), geen controle, nooit naar `src/assets/art/`.
 *
 * Staat los van `npm run check` en CI: draait alleen als er beelden binnenkomen.
 * Exitcode 1 als één bestand niet verwerkt kon worden.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_BYTES = 40 * 1024;
const MOODBOARD_MAX_BYTES = 150 * 1024;
const MARGIN = 0.06;
const QUALITIES = [86, 80, 74, 68, 62, 56, 50];

/** ArtIds uit de bron lezen (geen TS-import nodig); `as const`-lijst tussen `[` en `]`. */
function readArtIds() {
  const src = readFileSync(join(ROOT, 'src/missions/art.ts'), 'utf8');
  const list = src.match(/export const ART_IDS = \[([\s\S]*?)\] as const/);
  const drawn = src.match(/export const DRAWN_ART = \[([\s\S]*?)\] as const/);
  const ids = (m) => [...(m?.[1] ?? '').matchAll(/'([a-z-]+)'/g)].map((x) => x[1]);
  return { all: new Set(ids(list)), drawn: new Set(ids(drawn)) };
}

/** Groot (512 px): plaatjes die groot op de kaart of het eindscherm staan. */
const LARGE = new Set([
  'basket', 'frog', 'hen', 'tree-leafy', 'pine', 'mushroom', 'flower',
  'fox', 'squirrel', 'deer', 'hedgehog', 'caterpillar', 'ladybug', 'otter', 'fish', 'duck', 'chick', 'rabbit', 'sheep',
]);

async function webpUnder(pipeline, max) {
  for (const quality of QUALITIES) {
    const buf = await pipeline.clone().webp({ quality, alphaQuality: 90, effort: 6 }).toBuffer();
    if (buf.length <= max) return { buf, quality };
  }
  return null;
}

async function processMoodboard(file, outDir) {
  const out = join(outDir ?? join(ROOT, 'art'), 'stijlblad.webp');
  const res = await webpUnder(sharp(file).resize(1024, 1024, { fit: 'inside', withoutEnlargement: true }), MOODBOARD_MAX_BYTES);
  if (!res) throw new Error('past niet binnen 150 KB');
  await sharp(res.buf).toFile(out);
  return `${out} (${Math.round(res.buf.length / 1024)} KB, q${res.quality})`;
}

async function processArt(file, id, outDir) {
  // 1. Transparantiecontrole (bewezen versie in Python); exitcode 1 = afgekeurd.
  try {
    execFileSync('python3', ['-I', join(ROOT, 'scripts/artcheck.py'), file], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(`controle: ${String(e.stdout ?? e.message).trim()}`, { cause: e });
  }
  // 2. Bijsnijden tot de inhoud (alfa > 0).
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] > 0) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error('beeld is helemaal leeg');
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  // 3. Vierkant met marge, gecentreerd.
  const side = Math.ceil(Math.max(w, h) / (1 - 2 * MARGIN));
  const left = Math.floor((side - w) / 2), top = Math.floor((side - h) / 2);
  const square = await sharp(file)
    .ensureAlpha()
    .extract({ left: x0, top: y0, width: w, height: h })
    .extend({ left, top, right: side - w - left, bottom: side - h - top, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  // 4. Verkleinen en WebP onder het budget.
  const size = LARGE.has(id) ? 512 : 256;
  const res = await webpUnder(sharp(square).resize(size, size), MAX_BYTES);
  if (!res) throw new Error('past niet binnen 40 KB, ook niet bij de laagste kwaliteit');
  const dir = outDir ?? join(ROOT, 'src/assets/art');
  mkdirSync(dir, { recursive: true });
  const out = join(dir, `${id}.webp`);
  await sharp(res.buf).toFile(out);
  return `${out} (${size} px, ${Math.round(statSync(out).size / 1024)} KB, q${res.quality})`;
}

async function main() {
  const args = process.argv.slice(2);
  let outDir = null;
  const files = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') outDir = resolve(args[++i]);
    else files.push(args[i]);
  }
  if (files.length === 0) {
    console.error('Gebruik: node scripts/art.mjs [--out map] bestand.png ...');
    process.exit(2);
  }
  const ids = readArtIds();
  let ok = true;
  for (const file of files) {
    const name = basename(file).replace(/\.png$/i, '');
    try {
      let msg;
      if (name === 'stijlblad') msg = await processMoodboard(file, outDir);
      else if (ids.drawn.has(name)) throw new Error(`${name} is een getekende SVG (DRAWN_ART), geen PNG`);
      else if (!ids.all.has(name)) throw new Error(`naam is geen ArtId`);
      else msg = await processArt(file, name, outDir);
      console.log(`OK   ${basename(file)} → ${msg}`);
    } catch (e) {
      ok = false;
      console.log(`FOUT ${basename(file)}: ${e.message}`);
    }
  }
  process.exit(ok ? 0 : 1);
}

main();
