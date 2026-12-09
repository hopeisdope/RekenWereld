/**
 * Namen van alle plaatjes in het kinderdeel (zie PLAN_ART.md). Puur: alleen namen, geen
 * DOM. De presentatielaag (`presentation/art.ts`) zoekt bij elke naam een bestand in
 * `src/assets/art/<naam>.webp|svg`, en toont zolang dat er niet is de oude emoji.
 */
export const ART_IDS = [
  // Telbare voorwerpen en hints
  'apple-red', 'apple-green', 'stone', 'egg', 'paw', 'dot', 'scale', 'arrow-left', 'arrow-right',
  // Kaart: missies, gebied en versiering
  'basket', 'frog', 'hen', 'tree-leafy', 'pine', 'mushroom', 'flower',
  // Verzameling (beloningen)
  'fox', 'squirrel', 'deer', 'hedgehog', 'caterpillar', 'ladybug', 'otter', 'fish', 'duck', 'chick', 'rabbit', 'sheep',
  // Status en wijzende hand
  'lock', 'unlock', 'check', 'play', 'star', 'hand-up', 'hand-down', 'hand-right',
  // Bediening en feest
  'speaker-on', 'speaker-off', 'help', 'home', 'again', 'parents', 'confetti', 'sparkle', 'balloon', 'eyes', 'raised-hand', 'bulb',
] as const;

export type ArtId = (typeof ART_IDS)[number];

export const isArtId = (v: string): v is ArtId => (ART_IDS as readonly string[]).includes(v);

/**
 * Zelf getekende SVG's (in `src/assets/art/`), voor de kleinste telbare voorwerpen: scherper en
 * kleiner dan een gegenereerd beeld. Ze hebben altijd een bestand, dus geen emoji-reserve.
 */
export const DRAWN_ART = ['egg', 'paw', 'dot'] as const satisfies readonly ArtId[];

export type DrawnArtId = (typeof DRAWN_ART)[number];

export const isDrawnArt = (v: ArtId): v is DrawnArtId => (DRAWN_ART as readonly string[]).includes(v);
