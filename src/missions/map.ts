import type { ArtId } from './art';

/**
 * Indeling van de kaart van Het Getallenbos (coördinaten in procenten van een
 * vierkante kaart). Alleen data; tekenen gebeurt in presentation/screens/map.ts.
 */
export interface MapNode {
  x: number;
  y: number;
  /** Groot icoon op de kaart (zonder tekst herkenbaar). */
  icon: ArtId;
}

export interface AreaMap {
  nodes: Readonly<Record<string, MapNode>>;
  /** SVG-pad (viewBox 0 0 100 100) van het wandelpad langs de missies. */
  trail: string;
  /** SVG-pad van de rivier. */
  river: string;
  /** Losse versiering: [plaatje, x, y, grootte in % van de kaart]. */
  decor: readonly (readonly [ArtId, number, number, number])[];
}

/*
 * Indeling als een Z: onderaan voetstappen → appelmand, schuin omhoog naar de rivier,
 * bovenaan rivier → kippenhok. Een missie (ring + sterren) is ±21% breed en ±28% hoog;
 * de middelpunten liggen minstens 34% uit elkaar, zodat er ruimte blijft voor de uil
 * (die 19% naast de aangewezen missie staat) en de wijzende hand erboven.
 */
export const GETALLENBOS_MAP: AreaMap = {
  nodes: {
    voetstappen: { x: 22, y: 78, icon: 'paw' },
    appelmand: { x: 76, y: 76, icon: 'basket' },
    rivier: { x: 22, y: 36, icon: 'frog' },
    kippenhok: { x: 76, y: 36, icon: 'hen' },
  },
  trail: 'M 6 98 C 10 90, 14 84, 22 78 C 40 70, 58 84, 76 76 C 92 68, 44 58, 22 36 C 40 26, 58 46, 76 36',
  // Hoog op de kaart, zodat de kikker en het kippenhok er net onder passen.
  river: 'M -5 6 C 20 -4, 40 16, 60 4 S 90 -2, 105 8 L 105 16 C 88 10, 72 18, 58 14 S 22 10, -5 18 Z',
  decor: [
    ['pine', 6, 58, 8],
    ['tree-leafy', 94, 56, 8],
    ['pine', 50, 94, 7],
    ['mushroom', 36, 94, 5],
    ['flower', 62, 56, 4],
    ['tree-leafy', 94, 96, 7],
    ['stone', 50, 26, 5],
  ],
};
