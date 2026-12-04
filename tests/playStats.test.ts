import { describe, expect, it } from 'vitest';
import {
  deviceLabel,
  IDLE_MS,
  MAX_KEYS,
  parseRecord,
  PlayStats,
  SESSION_GAP_MS,
  startPlayStats,
  NO_PLAY_STATS,
  type PlayStatsEnv,
} from '../src/presentation/playStats';

const MIN = 60_000;

/** A fake browser: a clock you move by hand, one stored string and a list of sent beacons. */
function setup(options: { accept?: boolean; stored?: string | null } = {}) {
  const env = {
    time: 1_000_000_000,
    stored: options.stored ?? (null as string | null),
    sent: [] as URLSearchParams[],
    accept: options.accept ?? true,
  };
  const fake: PlayStatsEnv = {
    now: () => env.time,
    load: () => env.stored,
    save: (value) => {
      env.stored = value;
    },
    send: (body) => {
      env.sent.push(body);
      return env.accept;
    },
    device: '740x1130',
    mode: 'app',
  };
  const stats = new PlayStats('rekenwereld', fake);
  const at = (ms: number): void => {
    env.time += ms;
  };
  return { env, stats, at };
}

describe('PlayStats', () => {
  it('counts the time between touches, a first session, and sends it all on hide', () => {
    const { env, stats, at } = setup();
    stats.show();
    at(30_000);
    stats.activity();
    at(90_000);
    stats.activity();
    stats.hide();
    expect(env.sent).toHaveLength(1);
    const body = env.sent[0]!;
    expect(body.get('game')).toBe('rekenwereld');
    expect(body.get('minutes')).toBe('2.0');
    expect(body.get('sessions')).toBe('1');
    expect(body.get('device')).toBe('740x1130');
    expect(body.get('mode')).toBe('app');
    expect(body.get('parts')).toBe('start:2.0');
    expect(body.toString()).toContain('game=rekenwereld&');
  });

  it('does not count a gap longer than the idle limit, also not the last one before hide', () => {
    const { env, stats, at } = setup();
    stats.show();
    at(IDLE_MS + 1);
    stats.activity();
    at(2 * MIN);
    stats.hide();
    expect(env.sent[0]!.get('minutes')).toBe('2.0');

    const second = setup();
    second.stats.show();
    second.at(IDLE_MS + 1);
    second.stats.hide();
    // Only the new session is worth sending.
    expect(second.env.sent[0]!.get('minutes')).toBe('0.0');
    expect(second.env.sent[0]!.get('sessions')).toBe('1');
  });

  it('starts a new session only after a long break', () => {
    const { env, stats, at } = setup();
    stats.show();
    at(MIN);
    stats.hide();
    at(SESSION_GAP_MS - MIN);
    stats.show();
    at(MIN);
    stats.hide();
    expect(env.sent.map((b) => b.get('sessions'))).toEqual(['1', '0']);
    at(SESSION_GAP_MS + 1);
    stats.show();
    stats.hide();
    expect(env.sent.at(-1)!.get('sessions')).toBe('1');
  });

  it('counts a new session when someone returns to a screen that stayed on', () => {
    const { env, stats, at } = setup();
    stats.show();
    at(SESSION_GAP_MS + 1);
    stats.activity();
    at(MIN);
    stats.activity();
    stats.hide();
    expect(env.sent.at(-1)!.get('sessions')).toBe('2');
  });

  it('keeps time per part and events per counter, and ignores bad keys', () => {
    const { env, stats, at } = setup();
    stats.show();
    stats.setPart('easy');
    at(MIN);
    stats.activity();
    stats.setPart('medium');
    at(2 * MIN);
    stats.activity();
    stats.count('won');
    stats.count('won');
    stats.count('Bad key!');
    stats.setPart('with,comma');
    stats.hide();
    const body = env.sent[0]!;
    expect(body.get('parts')).toBe('easy:1.0,medium:2.0');
    expect(body.get('counts')).toBe('won:2');
  });

  it('never sends twice for hidden followed by pagehide, and nothing when there is nothing', () => {
    const { env, stats, at } = setup();
    stats.show();
    at(MIN);
    stats.activity();
    stats.hide();
    stats.hide();
    expect(env.sent).toHaveLength(1);
    stats.flush();
    expect(env.sent).toHaveLength(1);
  });

  it('keeps the buffer when the beacon is refused and sends it on the next show', () => {
    const { env, stats, at } = setup({ accept: false });
    stats.show();
    at(MIN);
    stats.activity();
    stats.hide();
    expect(env.sent).toHaveLength(1);
    env.accept = true;
    at(MIN);
    stats.show();
    expect(env.sent).toHaveLength(2);
    expect(env.sent[1]!.get('minutes')).toBe('1.0');
    expect(parseRecord(env.stored).ms).toBe(0);
  });

  it('survives a reload through storage', () => {
    const first = setup({ accept: false });
    first.stats.show();
    first.at(MIN);
    first.stats.activity();
    first.stats.count('won');
    first.stats.hide();
    const second = setup({ stored: first.env.stored });
    second.stats.flush();
    expect(second.env.sent[0]!.get('minutes')).toBe('1.0');
    expect(second.env.sent[0]!.get('counts')).toBe('won:1');
  });

  it('bounds the buffer: few keys and a cap on minutes per beacon', () => {
    const { env, stats, at } = setup({ accept: false });
    stats.show();
    for (let i = 0; i < 100; i++) {
      stats.setPart(`part_${i}`);
      stats.count(`count_${i}`);
      at(IDLE_MS);
      stats.activity();
    }
    stats.hide();
    const record = parseRecord(env.stored);
    expect(Object.keys(record.parts).length).toBeLessThanOrEqual(MAX_KEYS);
    expect(Object.keys(record.counts).length).toBeLessThanOrEqual(MAX_KEYS);
    expect(env.sent.at(-1)!.get('minutes')).toBe('240.0');
  });

  it('reads broken or foreign storage as empty and never throws', () => {
    expect(parseRecord('not json').ms).toBe(0);
    expect(parseRecord('{"v":2,"ms":5}').ms).toBe(0);
    expect(parseRecord('{"v":1,"ms":-5,"parts":{"ok":1,"BAD":2},"counts":null}')).toEqual({
      v: 1,
      ms: 0,
      parts: { ok: 1 },
      sessions: 0,
      counts: {},
      lastSeen: 0,
    });
    const broken: PlayStatsEnv = {
      now: () => 0,
      load: () => {
        throw new Error('SecurityError');
      },
      save: () => {
        throw new Error('QuotaExceededError');
      },
      send: () => {
        throw new Error('TypeError');
      },
      device: '0x0',
      mode: 'browser',
    };
    const stats = new PlayStats('rekenwereld', broken);
    expect(() => {
      stats.show();
      stats.count('won');
      stats.hide();
    }).not.toThrow();
  });
});

describe('deviceLabel', () => {
  it('rounds to 10 px with the short side first', () => {
    expect(deviceLabel(1133, 744)).toBe('740x1130');
    expect(deviceLabel(820, 1180)).toBe('820x1180');
  });
});

describe('startPlayStats', () => {
  it('does nothing outside the browser on the live site', () => {
    expect(startPlayStats('rekenwereld', 'rekenwereld:playstats')).toBe(NO_PLAY_STATS);
  });
});
