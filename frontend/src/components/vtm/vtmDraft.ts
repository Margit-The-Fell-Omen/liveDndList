import type {
  BloodSeverity,
  BloodSurge,
  FeedingPenalty,
  MendAmount,
  PowerBonus,
  RouseReroll,
  VtmAttributes,
  VtmFlawAssignmentRequest,
  VtmMeritAssignmentRequest,
  VtmSkills,
  VtmTouchstoneRequest,
} from '@/types';
import {DEFAULT_ATTRIBUTES, DEFAULT_SKILLS} from './vtmOptions';

export interface VtmDraft {
  chronicleId: number | '';
  name: string;
  concept: string;
  ambition: string;
  desire: string;
  sire: string;
  generation: number;
  humanity: number;
  experience: number;
  health: number;
  willpower: number;
  attributes: VtmAttributes;
  skills: VtmSkills;
  clanId: number | '';
  predatorTypeId: number | '';
  bloodPotency: number;
  hunger: number;
  bloodSurge: BloodSurge | '';
  bloodSeverity: BloodSeverity | '';
  feedingPenalty: FeedingPenalty | '';
  powerBonus: PowerBonus | '';
  mendAmount: MendAmount | '';
  rouseReroll: RouseReroll | '';
  merits: VtmMeritAssignmentRequest[];
  flaws: VtmFlawAssignmentRequest[];
  touchstones: VtmTouchstoneRequest[];
}

export function createInitialVtmDraft(): VtmDraft {
  return {
    chronicleId: '',
    name: '',
    concept: '',
    ambition: '',
    desire: '',
    sire: '',
    generation: 13,
    humanity: 7,
    experience: 0,
    health: 0,
    willpower: 0,
    attributes: {...DEFAULT_ATTRIBUTES},
    skills: {...DEFAULT_SKILLS},
    clanId: '',
    predatorTypeId: '',
    bloodPotency: 1,
    hunger: 1,
    bloodSurge: '',
    bloodSeverity: '',
    feedingPenalty: '',
    powerBonus: '',
    mendAmount: '',
    rouseReroll: '',
    merits: [],
    flaws: [],
    touchstones: [],
  };
}
