import { describe, expect, it } from 'vitest';
import { makeMultiplication, makeSkipCount, seededRng } from '../src/math/generate';
import { choicesFor, didacticDistractors, generateExercise, isConsistent, levelOf, TABLES, type SkillId } from '../src/math/skills';
import { buildRoundTasks, type Adaptation } from '../src/missions/build';
import { demoTask } from '../src/missions/demos';
import { kippenhok } from '../src/missions/getallenbos';
import type { PromptKind } from '../src/missions/types';
import { parseSkillStats, recordSkill } from '../src/state/mastery';
import { DEFAULT_SETTINGS, parseSettings, setTable, type DemoKey } from '../src/state/settings';

const adapt = (tables: readonly number[]): Adaptation => ({ shift: () => 0, needsPractice: () => false, maxTasks: 8, tables });

describe('keersommen en telrijen (tafels)', () => {
  it('keersom: factor × tafel, alleen uit de gekozen tafels', () => {
    const rng = seededRng(7);
    for (let n = 0; n < 500; n++) {
      const ex = makeMultiplication(rng, [5, 10], 4);
      const [factor, table] = ex.operands;
      expect([5, 10]).toContain(table);
      expect(factor).toBeGreaterThanOrEqual(1);
      expect(factor).toBeLessThanOrEqual(4);
      expect(ex.answer).toBe(factor * table);
      expect(isConsistent(ex)).toBe(true);
    }
    expect(() => makeMultiplication(rng, [], 5)).toThrow(RangeError);
  });

  it('telrij: begint op een veelvoud van de stap (niet 0), blijft binnen het bereik', () => {
    const rng = seededRng(8);
    for (let n = 0; n < 500; n++) {
      const ex = makeSkipCount(rng, TABLES, 5, 10);
      const [start, gap, len, step] = ex.operands;
      expect(TABLES as readonly number[]).toContain(step);
      expect(start).toBeGreaterThanOrEqual(step);
      expect(start % step).toBe(0);
      expect(start + (len - 1) * step).toBeLessThanOrEqual(10 * step);
      expect(ex.answer).toBe(start + gap * step);
      expect(isConsistent(ex)).toBe(true);
    }
  });

  it('afleiders bij een keersom: aantal groepjes, optellen i.p.v. keer, een groepje ernaast', () => {
    const ex = { id: 'x', operation: 'multiply' as const, operands: [4, 2], answer: 8 };
    expect(didacticDistractors(ex)).toEqual(expect.arrayContaining([4, 6, 10]));
    const choices = choicesFor(ex, levelOf('multiply', 1), seededRng(1))!;
    expect(choices).toContain(8);
    expect(new Set(choices).size).toBe(choices.length);
  });

  it('antwoordknoppen ook bij tafels van 5 en 10 geldig (alle niveaus)', () => {
    const rng = seededRng(9);
    for (const skill of ['multiply', 'skipCount'] as SkillId[]) {
      for (let level = 0; level < 2; level++) {
        const lv = { ...levelOf(skill, level), tables: TABLES };
        for (let n = 0; n < 300; n++) {
          const ex = generateExercise(skill, lv, rng);
          const choices = choicesFor(ex, lv, rng)!;
          expect(choices.filter((c) => c === ex.answer)).toHaveLength(1);
          expect(new Set(choices).size).toBe(lv.choices);
          for (const c of choices) expect(c).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

describe('missie Het kippenhok', () => {
  it('standaard alleen de tafel van 2, uitkomsten ≤ 20; ronde 1 als 2 + 2 + 2', () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let round = 0; round < 3; round++) {
        for (const t of buildRoundTasks(kippenhok, round, seededRng(seed))) {
          if (t.exercise.operation === 'multiply') expect(t.exercise.operands[1]).toBe(2);
          if (t.exercise.operation === 'skipCount') expect(t.exercise.operands[3]).toBe(2);
          expect(t.exercise.answer).toBeLessThanOrEqual(20);
          if (round === 0) expect(t.notation).toBe('repeatedAdd');
        }
      }
    }
  });

  it('volgt de tafels van de ouder; geen dubbele opgaven en nooit twee keer hetzelfde getal na elkaar', () => {
    for (const tables of [[5], [10], [2, 5, 10]]) {
      for (let seed = 0; seed < 200; seed++) {
        for (let round = 0; round < 3; round++) {
          const tasks = buildRoundTasks(kippenhok, round, seededRng(seed), adapt(tables));
          for (const t of tasks) {
            if (t.exercise.operation === 'multiply') expect(tables).toContain(t.exercise.operands[1]);
            if (t.exercise.operation === 'skipCount') expect(tables).toContain(t.exercise.operands[3]);
          }
          for (let i = 1; i < tasks.length; i++) expect(tasks[i].exercise.answer).not.toBe(tasks[i - 1].exercise.answer);
        }
      }
    }
  });

  it('voorbeelden: 3 × 2 eerst (als 2 + 2 + 2), en telrij 2, 4, ?, 8', () => {
    const m = demoTask('multiply/choice', seededRng(1), 'eggs');
    expect(m.exercise.operands).toEqual([3, 2]);
    expect(m.exercise.answer).toBe(6);
    expect(m.notation).toBe('repeatedAdd');
    expect(demoTask('multiply/choice', seededRng(1), 'eggs', [6]).exercise.answer).toBe(8);
    const s = demoTask('skipCount/choice', seededRng(1), 'eggs');
    expect(s.exercise.answer).toBe(6);
    expect(s.choices).toContain(6);
  });
});

describe('opslag van de nieuwe vaardigheden en instellingen', () => {
  it('statistieken van elke vaardigheid blijven bewaard (ook keersom en telrij)', () => {
    const stats = recordSkill(recordSkill({}, 'multiply', 'clean'), 'skipCount', 'hard');
    const back = parseSkillStats(JSON.parse(JSON.stringify(stats)));
    expect(back.multiply?.attempts).toBe(1);
    expect(back.skipCount?.attempts).toBe(1);
  });

  it('gezien-voorbeelden van elke soort blijven bewaard', () => {
    const kinds: PromptKind[] = ['multiply', 'skipCount'];
    const seen = kinds.map((k) => `${k}/choice` as DemoKey);
    expect(parseSettings({ seenDemos: seen }).seenDemos).toEqual(seen);
  });

  it('tafels: oude opslag zonder tafels = tafel van 2; kapotte waarden genegeerd', () => {
    expect(parseSettings({ sound: true, seenDemos: [] }).tables).toEqual([2]);
    expect(parseSettings({ tables: [10, 5, 5, 3, 'x'] }).tables).toEqual([5, 10]);
    expect(parseSettings({ tables: [] }).tables).toEqual([2]);
  });

  it('tafels aan/uit; de laatste blijft aan', () => {
    let s = setTable(DEFAULT_SETTINGS, 5, true);
    expect(s.tables).toEqual([2, 5]);
    s = setTable(s, 2, false);
    expect(s.tables).toEqual([5]);
    expect(setTable(s, 5, false).tables).toEqual([5]);
  });
});
