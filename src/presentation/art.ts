import { isDrawnArt, type ArtId, type DrawnArtId } from '../missions/art';
import { el } from './dom';

/**
 * Plaatjes uit `src/assets/art/` (WebP of SVG, bestandsnaam = ArtId). Vite geeft per bestand
 * een url met de juiste base, dus geen hardgecodeerde paden. Ontbreekt een bestand nog, dan
 * toont `art()` de oude emoji (zie PLAN_ART.md: per groep omzetten, batch voor batch).
 */
const FILES = import.meta.glob<string>('../assets/art/*.{webp,svg}', { eager: true, query: '?url', import: 'default' });

const URLS: Partial<Record<ArtId, string>> = {};
for (const [path, url] of Object.entries(FILES)) {
  const name = path.slice(path.lastIndexOf('/') + 1).replace(/\.(webp|svg)$/, '');
  URLS[name as ArtId] = url;
}

/**
 * De huidige emoji per plaatje; verdwijnt na de laatste batch. Getekende plaatjes
 * (`DRAWN_ART`) hebben altijd een bestand en dus geen emoji (🐾 toont twee afdrukken).
 */
const FALLBACK: Record<Exclude<ArtId, DrawnArtId>, string> = {
  'apple-red': '🍎',
  'apple-green': '🍏',
  stone: '🪨',
  scale: '⚖️',
  'arrow-left': '⬅️',
  'arrow-right': '➡️',
  basket: '🧺',
  frog: '🐸',
  hen: '🐔',
  'tree-leafy': '🌳',
  pine: '🌲',
  mushroom: '🍄',
  flower: '🌼',
  fox: '🦊',
  squirrel: '🐿️',
  deer: '🦌',
  hedgehog: '🦔',
  caterpillar: '🐛',
  ladybug: '🐞',
  otter: '🦦',
  fish: '🐟',
  duck: '🦆',
  chick: '🐥',
  rabbit: '🐇',
  sheep: '🐑',
  lock: '🔒',
  unlock: '🔓',
  check: '✔',
  play: '▶',
  star: '⭐',
  'hand-up': '👆',
  'hand-down': '👇',
  'hand-right': '👉',
  'speaker-on': '🔊',
  'speaker-off': '🔇',
  help: '❓',
  home: '🏠',
  again: '🔁',
  parents: '👪',
  confetti: '🎉',
  sparkle: '✨',
  balloon: '🎈',
  eyes: '👀',
  'raised-hand': '🙋',
  bulb: '💡',
};

/**
 * Eén plaatje van 1em × 1em (de lay-out leunt op `font-size`, net als bij emoji). Altijd
 * versiering: `alt=""` en `aria-hidden`; de knop of het vak eromheen heeft zelf een label.
 * Geen `decoding="async"`: dat kan bij het wisselen van opdracht een leeg frame geven.
 */
export function art(id: ArtId, className = ''): Element {
  const url = URLS[id];
  if (url) {
    const img = el('img', { class: `art ${className}`.trim(), src: url, alt: '', 'aria-hidden': 'true', draggable: 'false', 'data-art': id });
    return img;
  }
  const fallback = isDrawnArt(id) ? '' : FALLBACK[id];
  return el('span', { class: `art-emoji ${className}`.trim(), 'aria-hidden': 'true', 'data-art': id }, fallback);
}

/**
 * Laadt en decodeert alle plaatjes één keer bij het starten, zodat de sleepkloon of het dier
 * op het eindscherm niet de eerste keer leeg is. Niet afwachten; fouten worden genegeerd.
 */
export function preloadArt(): void {
  for (const url of Object.values(URLS)) {
    const img = new Image();
    img.src = url;
    img.decode?.().catch(() => {});
  }
}

/**
 * Goed antwoord markeren: class `right` plus een vinkje-badge als echt element (geen CSS
 * `content`, zodat het vinkje ook een plaatje kan zijn). Het badge bestaat alleen zolang het
 * antwoord goed is, zodat de tekst van de knop verder alleen het getal is.
 */
export function markRight(target: HTMLElement, on: boolean): void {
  target.classList.toggle('right', on);
  const badge = target.querySelector(':scope > .check-badge');
  if (on && !badge) target.append(el('span', { class: 'check-badge', 'aria-hidden': 'true' }, art('check')));
  if (!on) badge?.remove();
}
