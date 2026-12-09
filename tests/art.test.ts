import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ART_IDS, DRAWN_ART, isArtId } from '../src/missions/art';
import { getallenbos, missions } from '../src/missions/getallenbos';
import { GETALLENBOS_MAP } from '../src/missions/map';

const DIR = join(__dirname, '../src/assets/art');
const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => !f.startsWith('.')) : [];

describe('plaatjes (PLAN_ART.md)', () => {
  it('elke naam komt één keer voor', () => {
    expect(new Set(ART_IDS).size).toBe(ART_IDS.length);
  });

  it('missies, kaart en verzameling gebruiken alleen bekende namen', () => {
    const used = [
      getallenbos.icon,
      ...Object.values(missions).flatMap((m) => m.rounds.map((r) => r.reward)),
      ...Object.values(GETALLENBOS_MAP.nodes).map((n) => n.icon),
      ...GETALLENBOS_MAP.decor.map(([id]) => id),
    ];
    for (const id of used) expect(isArtId(id), id).toBe(true);
  });

  it('bestanden in src/assets/art heten naar een ArtId en zijn webp of svg', () => {
    for (const f of files) {
      const m = f.match(/^(.+)\.(webp|svg)$/);
      expect(m, f).not.toBeNull();
      expect(isArtId(m![1]), f).toBe(true);
    }
  });

  it('getekende plaatjes (ei, poot, stip) hebben altijd een SVG-bestand', () => {
    for (const id of DRAWN_ART) expect(files, id).toContain(`${id}.svg`);
  });

  it('budget: per bestand ≤ 40 KB, samen ≤ 1,5 MB (ook als de map nog leeg is)', () => {
    let total = 0;
    for (const f of files) {
      const size = statSync(join(DIR, f)).size;
      expect(size, f).toBeLessThanOrEqual(40 * 1024);
      total += size;
    }
    expect(total).toBeLessThanOrEqual(1.5 * 1024 * 1024);
  });
});
