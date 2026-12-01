import type { SkillId, SkillLevel } from '../math/skills';
import type { ArtId } from './art';
import type { Exercise } from '../math/types';

/** Hoe het kind antwoordt. */
export type InteractionKind = 'choice' | 'numberline' | 'sequence' | 'drag';

/**
 * Soort opdracht zoals het kind hem ziet; bepaalt de weergave en welk
 * voorbeeld wordt voorgedaan. Meestal gelijk aan de vaardigheid; 'jump' is
 * vooruit springen (optellen) en 'jumpBack' terug springen (aftrekken) op de
 * getallenlijn: elk een eigen voorbeeld.
 */
export type PromptKind = SkillId | 'jump' | 'jumpBack';

/**
 * Ondersteuning: 'concrete' toont voorwerpen bij de getallen; 'abstract'
 * alleen getallen. Bij een fout komen de voorwerpen altijd terug als hint.
 */
export type Support = 'concrete' | 'abstract';

/** Thema van de missie: welke voorwerpen er geteld/getoond worden. */
export type Theme = 'paws' | 'apples' | 'frog' | 'eggs';

/**
 * Hoe een keersom eronder staat: 'repeatedAdd' = 2 + 2 + 2 (brug vanuit het
 * optellen, ronde 1), 'times' = 3 × 2.
 */
export type Notation = 'repeatedAdd' | 'times';

export interface Task {
  id: string;
  prompt: PromptKind;
  interaction: InteractionKind;
  exercise: Exercise;
  support: Support;
  theme: Theme;
  /** Antwoordknoppen (bij 'choice'), in willekeurige volgorde. */
  choices?: readonly number[];
  /** Bereik van de getallenlijn (bij 'numberline'). */
  line?: { min: number; max: number };
  /** Keersom: notatie onder de groepjes (standaard 'times'). */
  notation?: Notation;
  /** De geplande opdracht waaruit deze is gemaakt (om bij aanpassing opnieuw te maken). */
  spec?: TaskSpec;
}

/** Eén geplande opdracht in een ronde. */
export interface TaskSpec {
  skill: SkillId;
  /** Index in SKILLS[skill].levels. */
  level: number;
  /** Kleine aanpassing op het niveau (bv. kleinere sprongen). */
  tweak?: Partial<SkillLevel>;
  prompt?: PromptKind;
  interaction?: InteractionKind;
  support?: Support;
  line?: { min: number; max: number };
  /** Keersom: notatie onder de groepjes. */
  notation?: Notation;
}

export interface Round {
  /** Verzamelobject (dier) dat het kind vindt na deze ronde. */
  reward: ArtId;
  specs: readonly TaskSpec[];
}

export interface Mission {
  id: string;
  /** Meteen open, zonder eerst de vorige missie (bv. omdat het al op school gebeurt). */
  openFromStart?: boolean;
  areaId: string;
  title: string;
  /** Korte uitleg voor ouders; niet nodig voor het kind. */
  goal: string;
  theme: Theme;
  rounds: readonly Round[];
}

export interface Area {
  id: string;
  name: string;
  /** Icoon naast de naam van het gebied. */
  icon: ArtId;
  missionIds: readonly string[];
}
