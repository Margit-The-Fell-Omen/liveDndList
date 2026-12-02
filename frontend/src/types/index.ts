// ═══════════════════════════════════════════════════════════════
// UTILITY & PAGINATION TYPES
// ═══════════════════════════════════════════════════════════════

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// ═══════════════════════════════════════════════════════════════
// USER & AUTH TYPES
// ═══════════════════════════════════════════════════════════════

export interface User {
  id: number;
  username: string;
  email: string;
  roles?: string[];
  enabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  user: User;
}

// ═══════════════════════════════════════════════════════════════
// REFERENCE DATA TYPES
// ═══════════════════════════════════════════════════════════════

export interface DocumentInfo {
  name: string;
  key: string;
  type?: string;
  display_name?: string;
  publisher?: CatalogReference;
  gamesystem?: CatalogReference;
  permalink?: string;
}

export interface RaceTrait {
  name: string;
  desc: string;
  type: string | null;
  order: number | null;
}

export interface Race {
  id?: number;
  name: string;
  key: string;
  desc: string;
  subspecies: boolean;
  subraceOf: string | null;
  subraceOfThis: string[];
  traits: RaceTrait[] | null;
  document?: DocumentInfo;
}

export type DndFeatType = 'GENERAL' | 'ORIGIN' | 'FIGHTING_STYLE' | 'EPIC_BOON';

export interface DndFeat {
  key: string;
  name: string;
  desc: string;
  type: DndFeatType;
  hasPrerequisite: boolean;
  prerequisite?: string;
  benefits: string[];
  document?: DocumentInfo;
}

export interface CatalogReference {
  name: string;
  key: string;
}

export interface ClassFeatureGainedAt {
  level: number;
  detail: string;
}

export interface ClassTableData {
  level: number;
  columnValue: string;
}

export type FeatureType =
    | 'CLASS_TABLE_DATA' | 'PROFICIENCY_BONUS' | 'CLASS_LEVEL_FEATURE'
    | 'PROFICIENCIES' | 'STARTING_EQUIPMENT' | 'CLASS_FEATURE_OPTION_LIST'
    | 'SPELL_SLOTS' | 'CORE_TRAITS_TABLE';

export interface ClassFeature {
  name: string;
  key: string;
  desc: string;
  featureType: FeatureType;
  gainedAt: ClassFeatureGainedAt[];
  dataForClassTable: ClassTableData[];
}

export interface CharacterClass {
  name: string;
  key: string;
  desc: string;
  hit_dice?: string;
  hitDice?: string;
  hitDiceName?: string;
  hitPointsOn1stLevel?: string;
  hitPointsOnHigherLevels?: string;
  savingThrows: string[];
  subclassOf: CatalogReference | null;
  subclasses: CatalogReference[];
  features: ClassFeature[];
  document?: DocumentInfo;
}

export interface BackgroundBenefit {
  name: string;
  type: string;
  desc: string;
}

export interface Background {
  name: string;
  key: string;
  desc: string;
  benefits: BackgroundBenefit[];
  document?: DocumentInfo;
}

// ═══════════════════════════════════════════════════════════════
// PRIMITIVE ENUMS
// ═══════════════════════════════════════════════════════════════

export type CharacterAlignment =
    | 'LAWFUL_GOOD' | 'NEUTRAL_GOOD' | 'CHAOTIC_GOOD'
    | 'LAWFUL_NEUTRAL' | 'TRUE_NEUTRAL' | 'CHAOTIC_NEUTRAL'
    | 'LAWFUL_EVIL' | 'NEUTRAL_EVIL' | 'CHAOTIC_EVIL' | 'UNALIGNED';

export type CharacterType = 'DND14' | 'DND24' | 'VTM5';

export type AbilityType =
    | 'STRENGTH' | 'DEXTERITY' | 'CONSTITUTION'
    | 'INTELLIGENCE' | 'WISDOM' | 'CHARISMA';

export type AbilityAbbr = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export type SkillName =
    | 'ACROBATICS' | 'ANIMAL_HANDLING' | 'ARCANA' | 'ATHLETICS' | 'DECEPTION'
    | 'HISTORY' | 'INSIGHT' | 'INTIMIDATION' | 'INVESTIGATION' | 'MEDICINE'
    | 'NATURE' | 'PERCEPTION' | 'PERFORMANCE' | 'PERSUASION' | 'RELIGION'
    | 'SLEIGHT_OF_HAND' | 'STEALTH' | 'SURVIVAL';

// Used only in SavingThrows (legacy reference in constants.ts)
export type AbilityName = AbilityType;

export type EquipmentType = 'WEAPON' | 'ARMOR' | 'GEAR' | 'CONSUMABLE' | 'TOOL' | 'OTHER';

export type SpellSchool =
    | 'ABJURATION' | 'CONJURATION' | 'DIVINATION' | 'ENCHANTMENT'
    | 'EVOCATION' | 'ILLUSION' | 'NECROMANCY' | 'TRANSMUTATION';

export type ArmorCategory = 'LIGHT' | 'MEDIUM' | 'HEAVY' | 'SHIELD';

export type ChoiceOptionsSource =
    | 'INLINE' | 'SKILL_LIST' | 'LANGUAGE_LIST' | 'FEAT_LIST'
    | 'SPELL_LIST' | 'TOOL_LIST' | 'WEAPON_LIST' | 'ARMOR_LIST' | 'ABILITY_LIST'
    | 'ORDER' | 'ANCESTRY';

export type CreatureSize = 'TINY' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'HUGE' | 'GARGANTUAN';

// ═══════════════════════════════════════════════════════════════
// ABILITY SCORES
// ═══════════════════════════════════════════════════════════════

export interface AbilityScores {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export interface AbilityScoresResponse {
  strength: number;
  strengthModifier: number;
  dexterity: number;
  dexterityModifier: number;
  constitution: number;
  constitutionModifier: number;
  intelligence: number;
  intelligenceModifier: number;
  wisdom: number;
  wisdomModifier: number;
  charisma: number;
  charismaModifier: number;
}

// ═══════════════════════════════════════════════════════════════
// PIPELINE OUTPUT TYPES (from ComputedCharacterState)
// ═══════════════════════════════════════════════════════════════

export interface SenseResponse {
  senseType: string;
  range: number;
}

export interface HitDiceEntryResponse {
  die: string;
  count: number;
}

export interface ProficienciesResponse {
  armor: string[];
  weapons: string[];
  tools: string[];
  languages: string[];
}

export interface ClassSpellcastingResponse {
  classKey: string;
  ability: string;
  casterType: string;
  spellSaveDc: number;
  spellAttackBonus: number;
  spellSlotsTotal: Record<number, number>;
  spellSlotsUsed: Record<number, number>;
  preparedSpellsCount: number | null;
  spellList: string | null;
  ritualCasting: boolean;
}

export interface SpellcastingResponse {
  classes: ClassSpellcastingResponse[];
}

export interface ResourceResponse {
  resourceKey: string;
  displayName: string;
  currentUses: number;
  maxUses: number;
  refreshOn: string;
  sourceFeatureId: number | null;
}

export interface ActionResponse {
  kind: 'ACTION' | 'BONUS_ACTION' | 'REACTION';
  name: string;
  description: string;
  resourceKey: string | null;
  uses: number | null;
  refresh: string | null;
}

export interface AttackModifierResponse {
  amount: number;
  dice: string | null;
  filter: unknown; // JsonNode — opaque on frontend for now
}

export interface FeatureChoiceAnswerResponse {
  choiceKey: string;
  name: string;
  selectedValues: unknown; // JsonNode array
}

export interface CharacterFeatureResponse {
  id: number;
  name: string;
  description: string;
  source: 'CLASS' | 'SUBCLASS' | 'RACE' | 'SUBRACE' | 'BACKGROUND' | 'FEAT' | 'FIGHTING_STYLE' | 'CUSTOM';
  sourceLabel: string;
  sourceContext: unknown; // JsonNode
  choices: FeatureChoiceAnswerResponse[];
}

export interface CustomFeatureResponse {
  id: number;
  name: string;
  description: string;
}

export interface PendingChoiceResponse {
  characterFeatureId: number;
  choiceKey: string;
  name: string;
  description: string;
  chooseCount: number;
  optionsSource: ChoiceOptionsSource;
  optionsFilter: unknown; // JsonNode
  currentSelection: unknown[] | null;
}

// ═══════════════════════════════════════════════════════════════
// EQUIPMENT & SPELL RESPONSES
// ═══════════════════════════════════════════════════════════════

export interface EquipmentResponse {
  id: number;
  name: string;
  description: string;
  quantity: number;
  weight: number;
  equipped: boolean;
  attuned: boolean;
  type: EquipmentType;
  damage?: string;
  armorClass?: number;
  damageType?: string;
  properties?: string;
  armorCategory?: ArmorCategory;
}

export interface DndCurrencyResponse {
  copper: number;
  silver: number;
  electrum: number;
  gold: number;
  platinum: number;
}

export interface SpellResponse {
  id: number;
  name: string;
  level: number;
  school: SpellSchool;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  concentration: boolean;
  ritual: boolean;
  description: string;
  higherLevels?: string;
}

export interface SkillResponse {
  id: number;
  skillType: SkillName;
  abilityType: AbilityType;
  proficient: boolean;
  expertise: boolean;
  totalBonus: number;
}

// ═══════════════════════════════════════════════════════════════
// CHARACTER TYPES
// ═══════════════════════════════════════════════════════════════

export interface DndClassLevel {
  level: number;
  classKey: string;
}

export interface CharacterSummary {
  id: number;
  name: string;
  raceKey: string;
  classDisplay: string;
  totalLevel: number;
  currentHitPoints: number;
  maxHitPoints: number;
  portraitUrl?: string;
  updatedAt: string;
  characterType?: CharacterType;
}

/**
 * A system-agnostic reference to a character shown in the unified character list.
 * The system-specific payloads stay in their own contexts; this is only the identity
 * and display metadata needed for navigation.
 */
export interface CharacterRef {
  key: string;
  system: CharacterType;
  id: number;
  name: string;
  meta: string;
  updatedAt?: string;
  chronicleId?: number;
  chronicleTitle?: string;
}

export interface Character {
  id: number;
  name: string;
  characterType: CharacterType;
  raceKey: string;
  alignment: CharacterAlignment;
  backgroundKey: string;
  experiencePoints: number;
  portraitUrl?: string;
  classesInfo: DndClassLevel[];
  totalLevel: number;

  abilityScores: AbilityScoresResponse;

  maxHitPoints: number;
  currentHitPoints: number;
  temporaryHitPoints: number;

  armorClass: number;
  armorClassBonus: number;
  initiative: number;
  proficiencyBonus: number;

  speeds: Record<string, number>;

  hitDice: Record<string, HitDiceEntryResponse>;

  size: string;
  creatureType: string;

  deathSaveSuccesses: number;
  deathSaveFailures: number;

  skills: SkillResponse[];

  savingThrowProficiencies: AbilityType[];

  proficiencies: ProficienciesResponse | null;

  senses: SenseResponse[];

  damageResistances: string[];
  damageImmunities: string[];
  damageVulnerabilities: string[];
  conditionImmunities: string[];

  equipment: EquipmentResponse[];
  currency: DndCurrencyResponse;

  spells: SpellResponse[];
  spellcastingAbility?: AbilityType;

  spellcasting: SpellcastingResponse | null;

  resources: ResourceResponse[];

  actions: ActionResponse[];

  attackModifiers: AttackModifierResponse[];

  features: CharacterFeatureResponse[];

  customFeatures: CustomFeatureResponse[];

  pendingChoices: PendingChoiceResponse[];

  backstory: string;
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;
  notes: string;

  createdAt: string;
  updatedAt: string;
}

// ═══════════════════════════════════════════════════════════════
// REQUEST TYPES
// ═══════════════════════════════════════════════════════════════

export interface CharacterCreateRequest {
  name: string;
  raceKey: string;
  backgroundKey: string;
  alignment?: CharacterAlignment;
  characterType?: CharacterType;
  classKey: string;
  abilityScores: AbilityScores;
  maxHitPoints: number;
  portraitUrl?: string;
  spellcastingAbility?: AbilityType;
}


export interface CharacterUpdateRequest {
  name?: string;
  raceKey?: string;
  alignment?: CharacterAlignment;
  backgroundKey?: string;
  abilityScores?: AbilityScores;
  maxHitPoints?: number;
  currentHitPoints?: number;
  temporaryHitPoints?: number;
  armorClassBonus?: number;
  speed?: number;
  portraitUrl?: string;
  spellcastingAbility?: string;
  backstory?: string;
  personalityTraits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  notes?: string;
  deathSaveSuccesses?: number;
  deathSaveFailures?: number;
  dndClassLevels?: DndClassLevel[];
  experiencePoints?: number;
  currency?: DndCurrencyResponse;
}

export interface SubmitChoiceRequest {
  selectedValues: unknown[];
}

export interface CustomFeatureRequest {
  name: string;
  description?: string;
}

export interface ResourceUpdateRequest {
  current?: number;
  delta?: number;
}

// ═══════════════════════════════════════════════════════════════
// CONTEXT TYPES
// ═══════════════════════════════════════════════════════════════

export interface CharacterContextType {
  characters: CharacterSummary[];
  currentCharacter: Character | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  races: Race[];
  feats: DndFeat[];
  classes: CharacterClass[];
  backgrounds: Background[];
  fetchCharacters: () => Promise<void>;
  fetchReferenceData: () => Promise<void>;
  selectCharacter: (id: number) => Promise<void>;
  clearCurrent: () => void;
  createCharacter: (data: CharacterCreateRequest) => Promise<Character>;
  updateCharacter: (id: number, data: CharacterUpdateRequest) => Promise<Character>;
  deleteCharacter: (id: number) => Promise<void>;
  clearError: () => void;
  // Equipment
  addEquipment: (data: EquipmentData) => Promise<void>;
  updateEquipment: (itemId: number, data: EquipmentData) => Promise<void>;
  removeEquipment: (itemId: number) => Promise<void>;
  toggleEquipmentEquipped: (itemId: number) => Promise<void>;
  // Spells
  addSpellToCharacter: (spellId: number) => Promise<void>;
  removeSpellFromCharacter: (spellId: number) => Promise<void>;
  // Choices
  submitChoice: (characterFeatureId: number, choiceKey: string, selectedValues: unknown[]) => Promise<void>;
  clearChoice: (characterFeatureId: number, choiceKey: string) => Promise<void>;
  // Custom features
  createCustomFeature: (name: string, description?: string) => Promise<void>;
  updateCustomFeature: (id: number, name: string, description?: string) => Promise<void>;
  deleteCustomFeature: (id: number) => Promise<void>;
  // Resources
  adjustResource: (resourceKey: string, delta: number) => Promise<void>;
}

export interface CharacterHubContextType {
  characters: CharacterRef[];
  active: CharacterRef | null;
  loading: boolean;
  select: (character: CharacterRef) => void;
  clearSelection: () => void;
  deleteCharacter: (character: CharacterRef) => Promise<void>;
}

export interface EquipmentData {
  name: string;
  description?: string;
  quantity: number;
  weight?: number;
  type: EquipmentType;
  equipped?: boolean;
  damage?: string;
  armorClass?: number;
  damageType?: string;
  properties?: string;
  armorCategory?: ArmorCategory;
}

export interface SpellData {
  name: string;
  level: number;
  school: SpellSchool;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  concentration: boolean;
  ritual: boolean;
  description: string;
  higherLevels?: string;
}

// ═══════════════════════════════════════════════════════════════
// CHARACTER SHARE / IMPORT TYPES
// ═══════════════════════════════════════════════════════════════

export interface ShareLinkResponse {
  url: string;
}

export interface ImportCharacterRequest {
  url: string;
}

export interface PublicCharacterResponse {
  characterType: CharacterType;
  dndCharacter?: Character;
  vtmCharacter?: VtmCharacter;
}

// ═══════════════════════════════════════════════════════════════
// VAMPIRE: THE MASQUERADE 5TH EDITION (VTM5) TYPES
// ═══════════════════════════════════════════════════════════════

export type VtmChronicleStatus =
    | 'PLANNED' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';

export type VtmDisciplineType = 'PHYSICAL' | 'MENTAL' | 'SOCIAL';

export interface VtmClan {
  id: number;
  name: string;
  description?: string;
  curse?: string;
  compulsion?: string;
  sourcebook?: string;
}

export interface VtmDiscipline {
  id: number;
  name: string;
  description?: string;
  disciplineType: VtmDisciplineType;
  sourcebook?: string;
}

export interface VtmPower {
  id: number;
  name: string;
  description?: string;
  level: number;
  amalgam?: string | null;
  prerequisite?: string | null;
  disciplineId?: number;
  disciplineName?: string;
}

export interface VtmPredatorType {
  id: number;
  name: string;
  description?: string;
  grantedSpecialty?: string;
  sourcebook?: string;
}

export interface VtmMortalMask {
  id: number;
  mortalName: string;
  occupation?: string;
  coverStory?: string;
  description?: string;
}

export interface VtmDisciplineDots {
  disciplineId: number;
  disciplineName: string;
  disciplineType: VtmDisciplineType;
  dots: number;
  powers: VtmPower[];
}

export interface VtmAttributes {
  strength: number;
  dexterity: number;
  stamina: number;
  charisma: number;
  manipulation: number;
  composure: number;
  intelligence: number;
  wits: number;
  resolve: number;
}

export interface VtmSkills {
  athletics: number;
  brawl: number;
  craft: number;
  drive: number;
  firearms: number;
  larceny: number;
  melee: number;
  stealth: number;
  survival: number;
  animalKen: number;
  etiquette: number;
  insight: number;
  intimidation: number;
  leadership: number;
  performance: number;
  persuasion: number;
  streetwise: number;
  subterfuge: number;
  academics: number;
  awareness: number;
  finance: number;
  investigation: number;
  medicine: number;
  occult: number;
  politics: number;
  science: number;
  technology: number;
}

export type TraitCategory = 'MENTAL' | 'PHYSICAL' | 'SOCIAL';

export type BloodSurge =
  | 'ONE_DIE' | 'TWO_DICE' | 'THREE_DICE' | 'FOUR_DICE' | 'FIVE_DICE'
  | 'SIX_DICE' | 'SEVEN_DICE' | 'EIGHT_DICE' | 'NINE_DICE' | 'TEN_DICE';

export type BloodSeverity = 'ZERO' | 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE';

export type FeedingPenalty =
  | 'NONE' | 'ANIMAL_BLOOD' | 'ANIMAL_AND_BAGGED' | 'ANIMAL_BAGGED_AND_COLD' | 'ALL_BLOOD';

export type PowerBonus = 'ZERO' | 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE';

export type MendAmount = 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE' | 'SIX';

export type RouseReroll = 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE';

export interface VtmMerit {
  id: number;
  name: string;
  category: TraitCategory;
  points: number;
  description?: string;
  sourcebook?: string;
}

export interface VtmFlaw {
  id: number;
  name: string;
  category: TraitCategory;
  points: number;
  description?: string;
  sourcebook?: string;
}

export interface CharacterMerit {
  meritId: number;
  name: string;
  category: TraitCategory;
  points: number;
  dots?: number;
  details?: string;
}

export interface CharacterFlaw {
  flawId: number;
  name: string;
  category: TraitCategory;
  points: number;
  dots?: number;
  details?: string;
}

export interface VtmTouchstone {
  id: number;
  name: string;
  conviction?: string;
  description?: string;
}

export interface VtmCharacter {
  id: number;
  chronicleId: number;
  name: string;
  concept?: string;
  ambition?: string;
  desire?: string;
  generation?: number;
  humanity?: number;
  bloodPotency?: number;
  sire?: string;
  experience?: number;
  health?: number;
  willpower?: number;
  hunger?: number;
  bloodSurge?: BloodSurge;
  bloodSeverity?: BloodSeverity;
  feedingPenalty?: FeedingPenalty;
  powerBonus?: PowerBonus;
  mendAmount?: MendAmount;
  rouseReroll?: RouseReroll;
  attributes?: VtmAttributes;
  skills?: VtmSkills;
  clanId?: number;
  clanName?: string;
  predatorTypeId?: number;
  predatorTypeName?: string;
  disciplines: VtmDisciplineDots[];
  merits?: CharacterMerit[];
  flaws?: CharacterFlaw[];
  touchstones?: VtmTouchstone[];
  mask?: VtmMortalMask | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VtmChronicleSummary {
  id: number;
  title: string;
  startDate?: string;
  status: VtmChronicleStatus;
  characterCount: number;
}

export interface VtmChronicle {
  id: number;
  playerUsername: string;
  title: string;
  description?: string;
  setting?: string;
  startDate?: string;
  status: VtmChronicleStatus;
  characterCount: number;
}

export interface VtmMeritAssignmentRequest {
  meritId: number;
  dots?: number;
  details?: string;
}

export interface VtmFlawAssignmentRequest {
  flawId: number;
  dots?: number;
  details?: string;
}

export interface VtmTouchstoneRequest {
  name: string;
  conviction?: string;
  description?: string;
}

export interface VtmCharacterRequest {
  clanId: number;
  predatorTypeId: number;
  name: string;
  concept?: string;
  ambition?: string;
  desire?: string;
  generation?: number;
  humanity?: number;
  bloodPotency?: number;
  sire?: string;
  experience?: number;
  health?: number;
  willpower?: number;
  hunger?: number;
  bloodSurge?: BloodSurge;
  bloodSeverity?: BloodSeverity;
  feedingPenalty?: FeedingPenalty;
  powerBonus?: PowerBonus;
  mendAmount?: MendAmount;
  rouseReroll?: RouseReroll;
  attributes?: VtmAttributes;
  skills?: VtmSkills;
  merits?: VtmMeritAssignmentRequest[];
  flaws?: VtmFlawAssignmentRequest[];
  touchstones?: VtmTouchstoneRequest[];
}

export interface VtmChronicleRequest {
  title: string;
  description?: string;
  setting?: string;
  startDate?: string;
  status?: VtmChronicleStatus;
}

export interface VtmDisciplineAssignmentRequest {
  disciplineId: number;
  dots: number;
}

export interface VtmDotsUpdateRequest {
  dots: number;
}

export interface VtmMortalMaskRequest {
  mortalName: string;
  occupation?: string;
  coverStory?: string;
  description?: string;
}

// ═══════════════════════════════════════════════════════════════
// VTM DATABASE ADMIN UTILITY (LAB 7-8)
// ═══════════════════════════════════════════════════════════════

export interface VtmTableSummary {
  name: string;
  rowCount: number;
}

export interface VtmColumnInfo {
  name: string;
  dataType: string;
  nullable: boolean;
  defaultValue?: string | null;
  primaryKey: boolean;
  ordinalPosition: number;
}

export interface VtmTableData {
  name: string;
  columns: VtmColumnInfo[];
  primaryKey: string[];
  rows: Record<string, string | null>[];
  totalRows: number;
  page: number;
  size: number;
}

export interface VtmColumnDefinition {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
}

export interface VtmCreateTableRequest {
  name: string;
  columns: VtmColumnDefinition[];
}

export interface VtmAddColumnRequest {
  name: string;
  type: string;
  nullable: boolean;
}

export interface VtmEditColumnRequest {
  newName?: string;
  newType?: string;
}

export interface VtmRowMutationRequest {
  values: Record<string, string | null>;
  primaryKey?: Record<string, string | null>;
}

export interface VtmBackupInfo {
  id: number;
  name: string;
  backupType: 'TABLE' | 'ROW' | 'DATABASE';
  tableName?: string | null;
  rowCount: number;
  createdAt: string;
}

export type VtmQueryLab = 'LAB5' | 'LAB6' | 'CUSTOM';

export interface VtmQueryInfo {
  id: number;
  name: string;
  lab: VtmQueryLab;
  description?: string | null;
  sql: string;
  systemQuery: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VtmQueryRequest {
  name: string;
  lab: VtmQueryLab;
  description?: string;
  sql: string;
}

export interface VtmQueryResult {
  columns: string[];
  rows: (string | null)[][];
  rowCount: number;
  truncated: boolean;
  elapsedMs: number;
}
