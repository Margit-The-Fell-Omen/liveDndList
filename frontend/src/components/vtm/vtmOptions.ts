import type {
  BloodSeverity,
  BloodSurge,
  FeedingPenalty,
  MendAmount,
  PowerBonus,
  RouseReroll,
  VtmAttributes,
  VtmSkills,
} from '@/types';

export const DOT_VALUES = [1, 2, 3, 4, 5];

export const BLOOD_SURGE_OPTIONS: { value: BloodSurge; label: string }[] = [
  {value: 'ONE_DIE', label: '1 die'},
  {value: 'TWO_DICE', label: '2 dice'},
  {value: 'THREE_DICE', label: '3 dice'},
  {value: 'FOUR_DICE', label: '4 dice'},
  {value: 'FIVE_DICE', label: '5 dice'},
  {value: 'SIX_DICE', label: '6 dice'},
  {value: 'SEVEN_DICE', label: '7 dice'},
  {value: 'EIGHT_DICE', label: '8 dice'},
  {value: 'NINE_DICE', label: '9 dice'},
  {value: 'TEN_DICE', label: '10 dice'},
];

export const BLOOD_SEVERITY_OPTIONS: { value: BloodSeverity; label: string }[] = [
  {value: 'ZERO', label: '0'}, {value: 'ONE', label: '1'}, {value: 'TWO', label: '2'},
  {value: 'THREE', label: '3'}, {value: 'FOUR', label: '4'}, {value: 'FIVE', label: '5'},
];

export const FEEDING_PENALTY_OPTIONS: { value: FeedingPenalty; label: string }[] = [
  {value: 'NONE', label: 'None'},
  {value: 'ANIMAL_BLOOD', label: 'Animal blood reduced'},
  {value: 'ANIMAL_AND_BAGGED', label: 'Animal & bagged reduced'},
  {value: 'ANIMAL_BAGGED_AND_COLD', label: 'Animal, bagged & cold reduced'},
  {value: 'ALL_BLOOD', label: 'All blood reduced'},
];

export const POWER_BONUS_OPTIONS: { value: PowerBonus; label: string }[] = [
  {value: 'ZERO', label: '+0'}, {value: 'ONE', label: '+1'}, {value: 'TWO', label: '+2'},
  {value: 'THREE', label: '+3'}, {value: 'FOUR', label: '+4'}, {value: 'FIVE', label: '+5'},
];

export const MEND_AMOUNT_OPTIONS: { value: MendAmount; label: string }[] = [
  {value: 'ONE', label: '1'}, {value: 'TWO', label: '2'}, {value: 'THREE', label: '3'},
  {value: 'FOUR', label: '4'}, {value: 'FIVE', label: '5'}, {value: 'SIX', label: '6'},
];

export const ROUSE_REROLL_OPTIONS: { value: RouseReroll; label: string }[] = [
  {value: 'ONE', label: '1'}, {value: 'TWO', label: '2'}, {value: 'THREE', label: '3'},
  {value: 'FOUR', label: '4'}, {value: 'FIVE', label: '5'},
];

export const DEFAULT_ATTRIBUTES: VtmAttributes = {
  strength: 0,
  dexterity: 0,
  stamina: 0,
  charisma: 0,
  manipulation: 0,
  composure: 0,
  intelligence: 0,
  wits: 0,
  resolve: 0,
};

export const DEFAULT_SKILLS: VtmSkills = {
  athletics: 0,
  brawl: 0,
  craft: 0,
  drive: 0,
  firearms: 0,
  larceny: 0,
  melee: 0,
  stealth: 0,
  survival: 0,
  animalKen: 0,
  etiquette: 0,
  insight: 0,
  intimidation: 0,
  leadership: 0,
  performance: 0,
  persuasion: 0,
  streetwise: 0,
  subterfuge: 0,
  academics: 0,
  awareness: 0,
  finance: 0,
  investigation: 0,
  medicine: 0,
  occult: 0,
  politics: 0,
  science: 0,
  technology: 0,
};

export const ATTRIBUTE_GROUPS: {
  title: string;
  fields: { key: keyof VtmAttributes; label: string }[];
}[] = [
  {
    title: 'Physical',
    fields: [
      {key: 'strength', label: 'Strength'},
      {key: 'dexterity', label: 'Dexterity'},
      {key: 'stamina', label: 'Stamina'},
    ],
  },
  {
    title: 'Social',
    fields: [
      {key: 'charisma', label: 'Charisma'},
      {key: 'manipulation', label: 'Manipulation'},
      {key: 'composure', label: 'Composure'},
    ],
  },
  {
    title: 'Mental',
    fields: [
      {key: 'intelligence', label: 'Intelligence'},
      {key: 'wits', label: 'Wits'},
      {key: 'resolve', label: 'Resolve'},
    ],
  },
];

export const SKILL_GROUPS: {
  title: string;
  fields: { key: keyof VtmSkills; label: string }[];
}[] = [
  {
    title: 'Physical',
    fields: [
      {key: 'athletics', label: 'Athletics'},
      {key: 'brawl', label: 'Brawl'},
      {key: 'craft', label: 'Craft'},
      {key: 'drive', label: 'Drive'},
      {key: 'firearms', label: 'Firearms'},
      {key: 'larceny', label: 'Larceny'},
      {key: 'melee', label: 'Melee'},
      {key: 'stealth', label: 'Stealth'},
      {key: 'survival', label: 'Survival'},
    ],
  },
  {
    title: 'Social',
    fields: [
      {key: 'animalKen', label: 'Animal Ken'},
      {key: 'etiquette', label: 'Etiquette'},
      {key: 'insight', label: 'Insight'},
      {key: 'intimidation', label: 'Intimidation'},
      {key: 'leadership', label: 'Leadership'},
      {key: 'performance', label: 'Performance'},
      {key: 'persuasion', label: 'Persuasion'},
      {key: 'streetwise', label: 'Streetwise'},
      {key: 'subterfuge', label: 'Subterfuge'},
    ],
  },
  {
    title: 'Mental',
    fields: [
      {key: 'academics', label: 'Academics'},
      {key: 'awareness', label: 'Awareness'},
      {key: 'finance', label: 'Finance'},
      {key: 'investigation', label: 'Investigation'},
      {key: 'medicine', label: 'Medicine'},
      {key: 'occult', label: 'Occult'},
      {key: 'politics', label: 'Politics'},
      {key: 'science', label: 'Science'},
      {key: 'technology', label: 'Technology'},
    ],
  },
];

export function clampInt(value: number, min: number, max?: number): number {
  const normalized = Number.isNaN(value) ? min : value;
  const lowerBounded = Math.max(min, normalized);
  return max === undefined ? lowerBounded : Math.min(max, lowerBounded);
}

export function clampRating(value: number): number {
  return clampInt(value, 0, 5);
}
