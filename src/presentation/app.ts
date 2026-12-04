import type { SkillId } from '../math/skills';
import { NO_PLAY_STATS, type PlayStatsApi } from './playStats';
import { skillOf, type Adaptation } from '../missions/build';
import { getallenbos, missions } from '../missions/getallenbos';
import { GETALLENBOS_MAP } from '../missions/map';
import { ADAPTIVE_RULES, effectiveShift, outcomeOf, parseSkillStats, recordSkill, skillStatus, type SkillStats } from '../state/mastery';
import { nextRound, parseProgress, recordResult, type Progress } from '../state/progress';
import { parentReport } from '../state/report';
import { parseResume, type ResumePoint } from '../state/resume';
import { DEFAULT_SETTINGS, markDemoSeen, parseSettings, setLevelOverride, setTable, type DemoKey, type Settings } from '../state/settings';
import { newlyUnlocked, toWorld } from '../state/world';
import { SCHEMA_VERSION, type Storage } from '../storage/storage';
import { preloadArt } from './art';
import { mapScreen } from './screens/map';
import { missionScreen, type SoundKind } from './screens/mission';
import { parentScreen } from './screens/parent';
import { goToPortal } from './portal';
import { openParentGate } from './screens/parentGate';
import { resultScreen } from './screens/result';
import { startScreen } from './screens/start';
import type { Screen } from './screens/types';
import { setSoundEnabled } from './sound';
import { dutchVoices, setSpeechEnabled, setVoicePreference, speak } from './speech';

/** Schermnavigatie: start → kaart → missie → eindscherm → kaart; ouders via de start. */
export function startApp(
  ui: HTMLElement,
  storage: Storage,
  rng: () => number = Math.random,
  sound?: (kind: SoundKind) => void,
  /** Speelstatistiek voor de ouder (tijd per missie, rondes); standaard doet hij niets. */
  playStats: PlayStatsApi = NO_PLAY_STATS,
): void {
  // Elk deel wordt apart en defensief ingelezen: één kapot deel kost niet de rest.
  const saved = storage.load();
  let progress: Progress = parseProgress(saved?.progress);
  let settings: Settings = parseSettings(saved?.settings);
  let resume: ResumePoint | null = parseResume(saved?.resume);
  let stats: SkillStats = parseSkillStats(saved?.skills);
  let current: Screen | null = null;
  const allMissions = getallenbos.missionIds.map((id) => missions[id]);
  const order = toWorld(allMissions);

  const applySound = () => {
    setSpeechEnabled(settings.sound);
    setSoundEnabled(settings.sound);
    setVoicePreference(settings.voiceURI, settings.speechRate);
  };
  applySound();

  function show(screen: Screen): void {
    current?.destroy?.();
    current = screen;
    ui.replaceChildren(screen.el);
    ui.scrollTo?.(0, 0);
  }

  function save(): void {
    storage.save({
      schemaVersion: SCHEMA_VERSION,
      progress: { ...progress },
      settings: {
        sound: settings.sound,
        seenDemos: [...settings.seenDemos],
        levelOverrides: { ...settings.levelOverrides },
        voiceURI: settings.voiceURI,
        speechRate: settings.speechRate,
        tables: [...settings.tables],
      },
      resume: resume ?? undefined,
      skills: { ...stats },
      updatedAt: new Date().toISOString(),
    });
  }

  const toggleSound = () => {
    settings = { ...settings, sound: !settings.sound };
    applySound();
    save();
    return settings.sound;
  };

  /** Aanpassing aan het kind voor het maken van een ronde. */
  const adaptation = (): Adaptation => ({
    shift: (k) => effectiveShift(stats[k], settings.levelOverrides[k]),
    needsPractice: (k) => skillStatus(stats[k]) === 'needsPractice',
    maxTasks: ADAPTIVE_RULES.maxTasksPerRound,
    tables: settings.tables,
  });

  /** Naar de spelletjesportal: eerst alles bewaren, dan pas de pagina verlaten. */
  const leaveToPortal = () => {
    save();
    playStats.flush();
    current?.destroy?.();
    goToPortal();
  };

  const goStart = () => {
    playStats.setPart('start');
    show(startScreen(settings.sound, () => goSelect(), toggleSound, () => openParentGate(ui, Math.random, goParents), leaveToPortal));
  };

  const goParents = () => {
    playStats.setPart('ouder');
    const report = parentReport(stats, settings.levelOverrides, progress, allMissions);
    show(
      parentScreen(report, storage.status(), settings.sound, { voices: dutchVoices(), selected: settings.voiceURI, rate: settings.speechRate }, {
        setOverride: (skill: SkillId, value) => {
          settings = setLevelOverride(settings, skill, value);
          save();
          goParents();
        },
        toggleSound,
        setVoice: (voiceURI, speechRate) => {
          settings = { ...settings, voiceURI, speechRate };
          applySound();
          save();
        },
        setTable: (table, on) => {
          settings = setTable(settings, table, on);
          save();
          goParents();
        },
        testVoice: () => speak('Hoi! Ik ben Uil Ollie. Hoeveel appels zijn het samen? Goed zo!'),
        reset: () => {
          // Alles wissen behalve de geluidsinstelling.
          progress = {};
          stats = {};
          resume = null;
          settings = { ...DEFAULT_SETTINGS, sound: settings.sound, voiceURI: settings.voiceURI, speechRate: settings.speechRate, tables: settings.tables };
          storage.clear();
          save();
          goStart();
        },
        close: goStart,
      }, settings.tables),
    );
  };

  const goSelect = (justUnlocked: readonly string[] = []) => {
    playStats.setPart('kaart');
    show(mapScreen(progress, resume, justUnlocked, goMission, goStart, leaveToPortal));
  };

  /** Missie openen: een onderbroken ronde gaat verder waar hij was, anders de volgende ronde. */
  const goMission = (id: string, replayRound?: number) => {
    const mission = missions[id];
    playStats.setPart(id);
    const resumeHere = replayRound === undefined && resume?.missionId === id && resume.round < mission.rounds.length ? resume : undefined;
    const round = replayRound ?? resumeHere?.round ?? nextRound(progress, id, mission.rounds.length);
    /** Voortgang van vóór deze ronde (voor nieuwe ster, nieuw dier en ontgrendelen). */
    let progressBefore = progress;
    show(
      missionScreen(
        mission,
        round,
        rng,
        {
          seenDemos: () => settings.seenDemos,
          onDemoSeen: (key: DemoKey) => {
            settings = markDemoSeen(settings, key);
            save();
          },
          onProgress: (point) => {
            resume = point;
            save();
          },
          onTaskDone: (task, mistakes) => {
            const skill = skillOf(task);
            const override = settings.levelOverrides[skill];
            const before = effectiveShift(stats[skill], override);
            stats = recordSkill(stats, skill, outcomeOf(mistakes));
            const after = effectiveShift(stats[skill], override);
            save();
            return after !== before ? { skill, shift: after } : null;
          },
          onRoundDone: (stars) => {
            playStats.count('ronde_klaar');
            progressBefore = progress;
            progress = recordResult(progress, id, stars, round, mission.rounds.length);
            save();
          },
          onFinish: () => {
            const unlocked = newlyUnlocked(order, progressBefore, progress);
            show(
              resultScreen(
                {
                  reward: mission.rounds[round].reward,
                  roundsDone: progress[id].roundsDone,
                  totalRounds: mission.rounds.length,
                  newRound: progress[id].roundsDone > (progressBefore[id]?.roundsDone ?? 0),
                  unlocked: unlocked.map((u) => GETALLENBOS_MAP.nodes[u].icon),
                },
                () => goMission(id, round),
                () => goSelect(unlocked),
              ),
            );
          },
          onQuit: () => {
            playStats.count('gestopt');
            goSelect();
          },
          sound: (kind) => sound?.(kind),
        },
        resumeHere,
        adaptation(),
      ),
    );
  };

  preloadArt();
  goStart();
}
