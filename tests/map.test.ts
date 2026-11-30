import { describe, expect, it } from 'vitest';
import { getallenbos } from '../src/missions/getallenbos';
import { GETALLENBOS_MAP } from '../src/missions/map';

// Een missie op de kaart (ring + sterren) is ±21% breed en ±28% hoog; de uil staat 19%
// ernaast. Met minstens 34% tussen de middelpunten blijft er ruimte (zie ook e2e/map.cjs).
describe('kaartindeling Het Getallenbos', () => {
  const nodes = Object.entries(GETALLENBOS_MAP.nodes);

  it('elke missie heeft een plek op de kaart', () => {
    for (const id of getallenbos.missionIds) expect(GETALLENBOS_MAP.nodes[id]).toBeDefined();
  });

  it('missies staan ruim binnen de kaart', () => {
    for (const [, n] of nodes) {
      expect(n.x).toBeGreaterThanOrEqual(10);
      expect(n.x).toBeLessThanOrEqual(90);
      expect(n.y).toBeGreaterThanOrEqual(10);
      expect(n.y).toBeLessThanOrEqual(90);
    }
  });

  it('middelpunten minstens 34% uit elkaar', () => {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const [, a] = nodes[i];
        const [, b] = nodes[j];
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${nodes[i][0]} ↔ ${nodes[j][0]}`).toBeGreaterThanOrEqual(34);
      }
    }
  });
});
