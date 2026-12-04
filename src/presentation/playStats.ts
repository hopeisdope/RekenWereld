/**
 * Speelstatistiek voor de ouder: actieve speeltijd, sessies en een paar tellers, verstuurd naar
 * de eigen Home Assistant van de ouder als het scherm verdwijnt. Hetzelfde bestand staat in elk
 * spel (DozenDoolhof, Kleurenbus, LuMi2d, RekenWereld); alleen commentaar en spelnaam verschillen.
 *
 * - Actieve tijd: de tijd tussen twee aanrakingen of toetsen telt alleen als het gat hoogstens
 *   `IDLE_MS` is; een langer gat telt niet. Verborgen tijd telt nooit.
 * - Een sessie begint als het scherm zichtbaar wordt na meer dan `SESSION_GAP_MS` stilte.
 * - Tijd per onderdeel (`setPart`) en gebeurtenissen per teller (`count`); sleutels `[a-z0-9_]`.
 * - Eén `navigator.sendBeacon` per verbergen, form-encoded (geen CORS-preflight). De buffer gaat
 *   pas leeg als de browser de beacon aanneemt; aangenomen is niet afgeleverd, dus een beacon die
 *   onderweg verloren gaat (offline, HA uit) is weg. Niets telt ooit dubbel.
 * - Alleen actief op de live site en nooit onder automatisering (`navigator.webdriver`): dev,
 *   preview en tests bereiken de echte webhook nooit. Gooit nooit.
 * - Geen namen of ID's: het apparaat is de schermmaat afgerond op 10 px, plus app of browser.
 */

/** Nabu Casa-cloudhook van de Home Assistant van de ouder. Noodgedwongen openbaar; HA controleert. */
export const PLAY_STATS_URL =
  'https://hooks.nabu.casa/gAAAAABrEybDJ3Ftz9OA1BdYAGs5kuK_CSJTYibO9K_NOL27ikidIt4xmn5OwetejUolCjAsYz86yK5gcnHY8LOiRDBIDVN3pWVVUhndkZjSbeZHqtyhP6KZToWfLpxo_qsO7ZK2m0qdQNCUVXJxuWzCSiOTsAfAygdUi6bb5vQoL8dwWrhaOIY=';
export const PLAY_STATS_HOST = 'hopeisdope.github.io';

export const IDLE_MS = 3 * 60_000;
export const SESSION_GAP_MS = 10 * 60_000;
/** Hoogstens zoveel onderdelen en tellers; extra sleutels vervallen. */
export const MAX_KEYS = 12;
/** Eén beacon meldt nooit meer dan dit (HA begrenst ook). */
export const MAX_MINUTES = 240;
const SAVE_EVERY_MS = 15_000;
const KEY = /^[a-z0-9_]{1,24}$/;

export interface PlayStatsRecord {
  v: 1;
  /** Nog niet verstuurde actieve tijd in milliseconden, totaal en per onderdeel. */
  ms: number;
  parts: Record<string, number>;
  /** Nog niet verstuurde sessies en tellers. */
  sessions: number;
  counts: Record<string, number>;
  /** Laatste moment van gebruik (epoch ms), om een nieuwe sessie van een korte pauze te scheiden. */
  lastSeen: number;
}

/** Alles wat de teller van buiten nodig heeft, zodat hij zonder browser te testen is. */
export interface PlayStatsEnv {
  now(): number;
  load(): string | null;
  save(value: string): void;
  /** Geeft true als de beacon is aangenomen. */
  send(body: URLSearchParams): boolean;
  /** Schermmaat afgerond op 10 px, korte zijde eerst, bijv. `740x1130`. */
  device: string;
  mode: 'app' | 'browser';
}

/** Wat de spellen aanroepen. `NO_PLAY_STATS` doet niets. */
export interface PlayStatsApi {
  setPart(name: string): void;
  count(name: string): void;
  flush(): void;
}

export const NO_PLAY_STATS: PlayStatsApi = { setPart() {}, count() {}, flush() {} };

function emptyRecord(lastSeen = 0): PlayStatsRecord {
  return { v: 1, ms: 0, parts: {}, sessions: 0, counts: {}, lastSeen };
}

function cleanMap(value: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (typeof value !== 'object' || value === null) return out;
  for (const [key, n] of Object.entries(value)) {
    if (Object.keys(out).length >= MAX_KEYS) break;
    if (KEY.test(key) && typeof n === 'number' && Number.isFinite(n) && n > 0) out[key] = n;
  }
  return out;
}

/** Leest een bewaard record voorzichtig in: alles wat vreemd is wordt een leeg record. */
export function parseRecord(text: string | null): PlayStatsRecord {
  if (!text) return emptyRecord();
  try {
    const raw = JSON.parse(text) as Partial<PlayStatsRecord> | null;
    if (!raw || raw.v !== 1) return emptyRecord();
    const num = (n: unknown): number =>
      typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0;
    return {
      v: 1,
      ms: num(raw.ms),
      parts: cleanMap(raw.parts),
      sessions: Math.floor(num(raw.sessions)),
      counts: cleanMap(raw.counts),
      lastSeen: num(raw.lastSeen),
    };
  } catch {
    return emptyRecord();
  }
}

function addTo(map: Record<string, number>, key: string, amount: number): void {
  if (map[key] === undefined && Object.keys(map).length >= MAX_KEYS) return;
  map[key] = (map[key] ?? 0) + amount;
}

const minutes = (ms: number): string => (ms / 60_000).toFixed(1);

export class PlayStats implements PlayStatsApi {
  private record: PlayStatsRecord;
  private part = 'start';
  /** Laatste activiteit terwijl zichtbaar; null als verborgen. */
  private last: number | null = null;
  private lastSave = 0;

  constructor(
    private readonly game: string,
    private readonly env: PlayStatsEnv,
  ) {
    this.record = parseRecord(this.safe(() => env.load(), null));
  }

  /** Scherm zichtbaar: eerst een restant opnieuw proberen, dan misschien een nieuwe sessie. */
  show(): void {
    if (this.last !== null) return;
    this.flush();
    const now = this.env.now();
    if (now - this.record.lastSeen > SESSION_GAP_MS) this.record.sessions += 1;
    this.record.lastSeen = now;
    this.last = now;
    this.store(now);
  }

  /** Een aanraking of toets. */
  activity(): void {
    if (this.last === null) return;
    const now = this.env.now();
    // Scherm bleef aan terwijl niemand speelde: terugkomen is een nieuwe sessie.
    if (now - this.record.lastSeen > SESSION_GAP_MS) this.record.sessions += 1;
    this.accrue(now);
    if (now - this.lastSave >= SAVE_EVERY_MS) this.store(now);
  }

  /** Scherm weg: lopende interval afsluiten, bewaren en versturen. */
  hide(): void {
    if (this.last === null) return;
    const now = this.env.now();
    this.accrue(now);
    this.last = null;
    this.store(now);
    this.flush();
  }

  setPart(name: string): void {
    if (!KEY.test(name) || name === this.part) return;
    if (this.last !== null) this.accrue(this.env.now());
    this.part = name;
  }

  count(name: string): void {
    if (!KEY.test(name)) return;
    addTo(this.record.counts, name, 1);
    this.store(this.env.now());
  }

  /** Verstuurt de buffer; leegt hem alleen als de beacon is aangenomen. */
  flush(): void {
    const body = this.body();
    if (!body) return;
    if (!this.safe(() => this.env.send(body), false)) return;
    this.record = emptyRecord(this.record.lastSeen);
    this.store(this.env.now());
  }

  /** De form-body van de volgende beacon, of null als er niets te melden is. */
  body(): URLSearchParams | null {
    const { ms, sessions, counts, parts } = this.record;
    const hasCounts = Object.keys(counts).length > 0;
    if (ms < 6_000 && sessions === 0 && !hasCounts) return null;
    const partList = Object.entries(parts)
      .filter(([, partMs]) => partMs >= 6_000)
      .map(([key, partMs]) => `${key}:${minutes(partMs)}`);
    return new URLSearchParams({
      game: this.game,
      device: this.env.device,
      mode: this.env.mode,
      minutes: minutes(Math.min(ms, MAX_MINUTES * 60_000)),
      sessions: String(sessions),
      parts: partList.join(','),
      counts: Object.entries(counts)
        .map(([key, n]) => `${key}:${n}`)
        .join(','),
    });
  }

  private accrue(now: number): void {
    if (this.last === null) return;
    const gap = now - this.last;
    if (gap > 0 && gap <= IDLE_MS) {
      this.record.ms += gap;
      addTo(this.record.parts, this.part, gap);
    }
    this.last = now;
    this.record.lastSeen = now;
  }

  private store(now: number): void {
    this.lastSave = now;
    this.safe(() => this.env.save(JSON.stringify(this.record)), undefined);
  }

  private safe<T>(fn: () => T, fallback: T): T {
    try {
      return fn();
    } catch {
      return fallback;
    }
  }
}

/** Schermmaat afgerond op 10 px, korte zijde eerst; geen namen of ID's. */
export function deviceLabel(width: number, height: number): string {
  const round = (n: number): number => Math.round(n / 10) * 10;
  return `${round(Math.min(width, height))}x${round(Math.max(width, height))}`;
}

/**
 * Koppelt de speelstatistiek aan de browser. Geeft `NO_PLAY_STATS` buiten de live site, onder
 * automatisering, of als er iets ontbreekt.
 */
export function startPlayStats(game: string, storageKey: string): PlayStatsApi {
  try {
    if (location.hostname !== PLAY_STATS_HOST || navigator.webdriver) return NO_PLAY_STATS;
    if (typeof navigator.sendBeacon !== 'function') return NO_PLAY_STATS;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const stats = new PlayStats(game, {
      now: () => Date.now(),
      load: () => localStorage.getItem(storageKey),
      save: (value) => localStorage.setItem(storageKey, value),
      send: (body) => navigator.sendBeacon(PLAY_STATS_URL, body),
      device: deviceLabel(screen.width, screen.height),
      mode: standalone ? 'app' : 'browser',
    });
    const onActivity = (): void => stats.activity();
    for (const type of ['pointerdown', 'keydown']) {
      window.addEventListener(type, onActivity, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stats.hide();
      else stats.show();
    });
    window.addEventListener('pagehide', () => stats.hide());
    window.addEventListener('pageshow', () => {
      if (!document.hidden) stats.show();
    });
    if (!document.hidden) stats.show();
    return stats;
  } catch {
    return NO_PLAY_STATS;
  }
}
