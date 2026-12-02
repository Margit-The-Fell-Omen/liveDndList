import {type ChangeEvent, useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Card} from '@/components/common/Card';
import {Button} from '@/components/common/Button';
import {Input, Select} from '@/components/common/Input';
import {useDebouncedCallback} from '@/hooks/useDebounce';
import {DisciplinePickerModal} from './DisciplinePickerModal';
import {MortalMaskModal} from './MortalMaskModal';
import {TraitPickerModal} from './TraitPickerModal';
import {TouchstoneModal} from './TouchstoneModal';
import {ShareCharacterModal} from '@/components/share/ShareCharacterModal';
import type {
  BloodSeverity,
  BloodSurge,
  FeedingPenalty,
  MendAmount,
  PowerBonus,
  RouseReroll,
  VtmAttributes,
  VtmCharacterRequest,
  VtmSkills,
} from '@/types';
import styles from './VtmCharacterSheet.module.css';
import {VtmDotRating} from './VtmDotRating';
import {VtmInfoModal} from './VtmInfoModal';
import {clampInt} from './vtmOptions';

const DOT_VALUES = [1, 2, 3, 4, 5];

const BLOOD_SURGE_OPTIONS: { value: BloodSurge; label: string }[] = [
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

const BLOOD_SEVERITY_OPTIONS: { value: BloodSeverity; label: string }[] = [
  {value: 'ZERO', label: '0'}, {value: 'ONE', label: '1'}, {value: 'TWO', label: '2'},
  {value: 'THREE', label: '3'}, {value: 'FOUR', label: '4'}, {value: 'FIVE', label: '5'},
];

const FEEDING_PENALTY_OPTIONS: { value: FeedingPenalty; label: string }[] = [
  {value: 'NONE', label: 'None'},
  {value: 'ANIMAL_BLOOD', label: 'Animal blood reduced'},
  {value: 'ANIMAL_AND_BAGGED', label: 'Animal & bagged reduced'},
  {value: 'ANIMAL_BAGGED_AND_COLD', label: 'Animal, bagged & cold reduced'},
  {value: 'ALL_BLOOD', label: 'All blood reduced'},
];

const POWER_BONUS_OPTIONS: { value: PowerBonus; label: string }[] = [
  {value: 'ZERO', label: '+0'}, {value: 'ONE', label: '+1'}, {value: 'TWO', label: '+2'},
  {value: 'THREE', label: '+3'}, {value: 'FOUR', label: '+4'}, {value: 'FIVE', label: '+5'},
];

const MEND_AMOUNT_OPTIONS: { value: MendAmount; label: string }[] = [
  {value: 'ONE', label: '1'}, {value: 'TWO', label: '2'}, {value: 'THREE', label: '3'},
  {value: 'FOUR', label: '4'}, {value: 'FIVE', label: '5'}, {value: 'SIX', label: '6'},
];

const ROUSE_REROLL_OPTIONS: { value: RouseReroll; label: string }[] = [
  {value: 'ONE', label: '1'}, {value: 'TWO', label: '2'}, {value: 'THREE', label: '3'},
  {value: 'FOUR', label: '4'}, {value: 'FIVE', label: '5'},
];

const DEFAULT_ATTRIBUTES: VtmAttributes = {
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

const DEFAULT_SKILLS: VtmSkills = {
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

const ATTRIBUTE_GROUPS: {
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

const SKILL_GROUPS: {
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

const NUMBER_BOUNDS: Record<
  'generation' | 'humanity' | 'bloodPotency',
  { min: number; max?: number }
> = {
  generation: {min: 1, max: 16},
  humanity: {min: 0, max: 10},
  bloodPotency: {min: 0, max: 10},
};

const EXTRA_BOUNDS: Record<
  'experience' | 'health' | 'willpower' | 'hunger',
  { min: number; max?: number }
> = {
  experience: {min: 0},
  health: {min: 0},
  willpower: {min: 0},
  hunger: {min: 0, max: 5},
};

export function VtmCharacterSheet() {
  const {
    currentCharacter,
    chronicles,
    clans,
    predatorTypes,
    merits,
    flaws,
    saving,
    updateCharacter,
    updateDisciplineDots,
    removeDiscipline,
    removeMerit,
    removeFlaw,
    removeTouchstone,
  } = useVtm();

  const [nameDraft, setNameDraft] = useState('');
  const [conceptDraft, setConceptDraft] = useState('');
  const [ambitionDraft, setAmbitionDraft] = useState('');
  const [desireDraft, setDesireDraft] = useState('');
  const [generationDraft, setGenerationDraft] = useState('0');
  const [humanityDraft, setHumanityDraft] = useState('0');
  const [bloodPotencyDraft, setBloodPotencyDraft] = useState('0');
  const [attributesDraft, setAttributesDraft] = useState<VtmAttributes>(DEFAULT_ATTRIBUTES);
  const [skillsDraft, setSkillsDraft] = useState<VtmSkills>(DEFAULT_SKILLS);
  const [sireDraft, setSireDraft] = useState('');
  const [experienceDraft, setExperienceDraft] = useState('0');
  const [healthDraft, setHealthDraft] = useState('0');
  const [willpowerDraft, setWillpowerDraft] = useState('0');
  const [hungerDraft, setHungerDraft] = useState('0');

  const [isDisciplinePickerOpen, setIsDisciplinePickerOpen] = useState(false);
  const [isMaskModalOpen, setIsMaskModalOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [traitModal, setTraitModal] = useState<{open: boolean; kind: 'merit' | 'flaw'}>(
      {open: false, kind: 'merit'});
  const [isTouchstoneModalOpen, setIsTouchstoneModalOpen] = useState(false);

  const [infoClanId, setInfoClanId] = useState<number | null>(null);
  const [infoPredatorId, setInfoPredatorId] = useState<number | null>(null);
  const [infoMeritId, setInfoMeritId] = useState<number | null>(null);
  const [infoFlawId, setInfoFlawId] = useState<number | null>(null);
  const [infoTouchstoneId, setInfoTouchstoneId] = useState<number | null>(null);

  useEffect(() => {
    if (!currentCharacter) return;
    setNameDraft(currentCharacter.name);
    setConceptDraft(currentCharacter.concept ?? '');
    setAmbitionDraft(currentCharacter.ambition ?? '');
    setDesireDraft(currentCharacter.desire ?? '');
    setGenerationDraft(String(currentCharacter.generation ?? 0));
    setHumanityDraft(String(currentCharacter.humanity ?? 0));
    setBloodPotencyDraft(String(currentCharacter.bloodPotency ?? 0));
    setAttributesDraft({...DEFAULT_ATTRIBUTES, ...(currentCharacter.attributes ?? {})});
    setSkillsDraft({...DEFAULT_SKILLS, ...(currentCharacter.skills ?? {})});
    setSireDraft(currentCharacter.sire ?? '');
    setExperienceDraft(String(currentCharacter.experience ?? 0));
    setHealthDraft(String(currentCharacter.health ?? 0));
    setWillpowerDraft(String(currentCharacter.willpower ?? 0));
    setHungerDraft(String(currentCharacter.hunger ?? 0));
  }, [currentCharacter?.id]);

  const debouncedUpdate = useDebouncedCallback(
      (patch: Partial<VtmCharacterRequest>) => {
        void updateCharacter(patch);
      },
      500,
  );

  if (!currentCharacter) {
    return null;
  }

  const chronicle = chronicles.find(c => c.id === currentCharacter.chronicleId);
  const chronicleTitle = chronicle?.title ?? 'Chronicle';

  const infoClan = clans.find(clan => clan.id === infoClanId);
  const infoPredator = predatorTypes.find(predator => predator.id === infoPredatorId);
  const infoMerit = merits.find(merit => merit.id === infoMeritId);
  const infoFlaw = flaws.find(flaw => flaw.id === infoFlawId);
  const infoTouchstone = infoTouchstoneId !== null
      ? (currentCharacter.touchstones ?? []).find(t => t.id === infoTouchstoneId)
      : undefined;
  const assignedMerit = infoMeritId !== null
      ? (currentCharacter.merits ?? []).find(m => m.meritId === infoMeritId)
      : undefined;
  const assignedFlaw = infoFlawId !== null
      ? (currentCharacter.flaws ?? []).find(f => f.flawId === infoFlawId)
      : undefined;

  const handleTextChange = (
      key: 'name' | 'concept' | 'ambition' | 'desire',
      raw: string,
      setter: (value: string) => void,
  ) => {
    setter(raw);
    debouncedUpdate({[key]: raw});
  };

  const handleNumberChange = (
      key: 'generation' | 'humanity' | 'bloodPotency',
      raw: string,
      setter: (value: string) => void,
  ) => {
    const bounds = NUMBER_BOUNDS[key];
    const clamped = clampInt(parseInt(raw, 10), bounds.min, bounds.max);
    setter(String(clamped));
    debouncedUpdate({[key]: clamped});
  };

  const handleText = (key: 'name' | 'concept' | 'ambition' | 'desire') =>
      (event: ChangeEvent<HTMLInputElement>) => {
        const setters = {
          name: setNameDraft,
          concept: setConceptDraft,
          ambition: setAmbitionDraft,
          desire: setDesireDraft,
        };
        handleTextChange(key, event.target.value, setters[key]);
      };

  const handleNumber = (key: 'generation' | 'humanity' | 'bloodPotency') =>
      (event: ChangeEvent<HTMLInputElement>) => {
        const setters = {
          generation: setGenerationDraft,
          humanity: setHumanityDraft,
          bloodPotency: setBloodPotencyDraft,
        };
        handleNumberChange(key, event.target.value, setters[key]);
      };

  const updateAttribute = (key: keyof VtmAttributes, value: number) => {
    const next = {...attributesDraft, [key]: value};
    setAttributesDraft(next);
    debouncedUpdate({attributes: next});
  };

  const updateSkill = (key: keyof VtmSkills, value: number) => {
    const next = {...skillsDraft, [key]: value};
    setSkillsDraft(next);
    debouncedUpdate({skills: next});
  };

  const handleSireChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSireDraft(event.target.value);
    debouncedUpdate({sire: event.target.value});
  };

  const handleExtraNumber = (
      key: 'experience' | 'health' | 'willpower' | 'hunger',
      raw: string,
      setter: (value: string) => void,
  ) => {
    const bounds = EXTRA_BOUNDS[key];
    const clamped = clampInt(parseInt(raw, 10), bounds.min, bounds.max);
    setter(String(clamped));
    debouncedUpdate({[key]: clamped});
  };

  const handleExtra = (key: 'experience' | 'health' | 'willpower' | 'hunger') =>
      (event: ChangeEvent<HTMLInputElement>) => {
        const setters = {
          experience: setExperienceDraft,
          health: setHealthDraft,
          willpower: setWillpowerDraft,
          hunger: setHungerDraft,
        };
        handleExtraNumber(key, event.target.value, setters[key]);
      };

  return (
      <div className={styles.page}>
        <div className={styles.sheetGrid}>
          <div className={`${styles.header} ${styles.headerArea}`}>
            <div className={styles.nameRow}>
              <Input
                  name="name"
                  value={nameDraft}
                  onChange={handleText('name')}
                  placeholder="Character Name"
                  className={styles.nameInput}
              />
              <span className={styles.systemBadge}
                    title="Game system cannot be changed after creation.">
                Vampire: The Masquerade 5e
              </span>
              <Button
                  variant="secondary"
                  size="small"
                  onClick={() => setIsShareOpen(true)}
                  disabled={saving}
              >
                Share
              </Button>
            </div>
            <div className={styles.chipRow}>
              <button
                  type="button"
                  className={`${styles.chip} ${styles.chipButton}`}
                  onClick={() => setInfoClanId(currentCharacter.clanId ?? null)}
              >
                <span className={styles.chipLabel}>Clan</span>
                <span className={styles.chipValue}>{currentCharacter.clanName ?? '—'}</span>
              </button>
              <button
                  type="button"
                  className={`${styles.chip} ${styles.chipButton}`}
                  onClick={() => setInfoPredatorId(currentCharacter.predatorTypeId ?? null)}
              >
                <span className={styles.chipLabel}>Predator Type</span>
                <span className={styles.chipValue}>
                  {currentCharacter.predatorTypeName ?? '—'}
                </span>
              </button>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>Chronicle</span>
                <span className={styles.chipValue}>{chronicleTitle}</span>
              </div>
            </div>
          </div>

          <Card title="Kindred" className={styles.kindredArea}>
            <div className={styles.stats}>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Generation</label>
                <Input
                    type="number"
                    min={1}
                    max={16}
                    value={generationDraft}
                    onChange={handleNumber('generation')}
                    className={styles.statInput}
                />
              </div>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Humanity</label>
                <Input
                    type="number"
                    min={0}
                    max={10}
                    value={humanityDraft}
                    onChange={handleNumber('humanity')}
                    className={styles.statInput}
                />
              </div>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Blood Potency</label>
                <Input
                    type="number"
                    min={0}
                    max={10}
                    value={bloodPotencyDraft}
                    onChange={handleNumber('bloodPotency')}
                    className={styles.statInput}
                />
              </div>
            </div>

            <Input
                label="Concept"
                value={conceptDraft}
                onChange={handleText('concept')}
                placeholder="Who were you before the Embrace?"
                fullWidth
            />
            <Input
                label="Ambition"
                value={ambitionDraft}
                onChange={handleText('ambition')}
                placeholder="What do you want?"
                fullWidth
            />
            <Input
                label="Desire"
                value={desireDraft}
                onChange={handleText('desire')}
                placeholder="What do you hunger for?"
                fullWidth
            />
            <Input
                label="Sire"
                value={sireDraft}
                onChange={handleSireChange}
                placeholder="Who Embraced you?"
                fullWidth
            />
            <div className={styles.stats}>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Experience</label>
                <Input
                    type="number"
                    min={0}
                    value={experienceDraft}
                    onChange={handleExtra('experience')}
                    className={styles.statInput}
                />
              </div>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Health</label>
                <Input
                    type="number"
                    min={0}
                    value={healthDraft}
                    onChange={handleExtra('health')}
                    className={styles.statInput}
                />
              </div>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Willpower</label>
                <Input
                    type="number"
                    min={0}
                    value={willpowerDraft}
                    onChange={handleExtra('willpower')}
                    className={styles.statInput}
                />
              </div>
              <div className={styles.stat}>
                <label className={styles.statLabel}>Hunger</label>
                <Input
                    type="number"
                    min={0}
                    max={5}
                    value={hungerDraft}
                    onChange={handleExtra('hunger')}
                    className={styles.statInput}
                />
              </div>
            </div>
          </Card>

          <Card title="Attributes" className={styles.attributesArea}>
            <div className={styles.attributeGroups}>
              {ATTRIBUTE_GROUPS.map(group => (
                  <div key={group.title} className={styles.attributeGroup}>
                    <div className={styles.groupTitle}>{group.title}</div>
                    <div className={styles.attributeList}>
                      {group.fields.map(field => (
                          <div key={field.key} className={styles.attributeRow}>
                            <span className={styles.attributeLabel}>{field.label}</span>
                            <VtmDotRating
                                value={attributesDraft[field.key]}
                                label={field.label}
                                onChange={value => updateAttribute(field.key, value)}
                                disabled={saving}
                            />
                          </div>
                      ))}
                    </div>
                  </div>
              ))}
            </div>
          </Card>

          <Card title="Skills" className={styles.skillsArea}>
            <div className={styles.skillGroups}>
              {SKILL_GROUPS.map(group => (
                  <div key={group.title} className={styles.skillGroup}>
                    <div className={styles.groupTitle}>{group.title}</div>
                    <div className={styles.skillList}>
                      {group.fields.map(field => (
                          <div key={field.key} className={styles.skillRow}>
                            <span className={styles.skillLabel}>{field.label}</span>
                            <VtmDotRating
                                value={skillsDraft[field.key]}
                                label={field.label}
                                onChange={value => updateSkill(field.key, value)}
                                disabled={saving}
                            />
                          </div>
                      ))}
                    </div>
                  </div>
              ))}
            </div>
          </Card>

          <Card title="Blood" className={styles.bloodArea}>
            <div className={styles.bloodGrid}>
              <Select
                  label="Blood Surge"
                  value={currentCharacter.bloodSurge ?? ''}
                  onChange={e => void updateCharacter({
                    bloodSurge: e.target.value as BloodSurge,
                  })}
                  options={BLOOD_SURGE_OPTIONS}
              />
              <Select
                  label="Bane Severity"
                  value={currentCharacter.bloodSeverity ?? ''}
                  onChange={e => void updateCharacter({
                    bloodSeverity: e.target.value as BloodSeverity,
                  })}
                  options={BLOOD_SEVERITY_OPTIONS}
              />
              <Select
                  label="Feeding Penalty"
                  value={currentCharacter.feedingPenalty ?? ''}
                  onChange={e => void updateCharacter({
                    feedingPenalty: e.target.value as FeedingPenalty,
                  })}
                  options={FEEDING_PENALTY_OPTIONS}
              />
              <Select
                  label="Power Bonus"
                  value={currentCharacter.powerBonus ?? ''}
                  onChange={e => void updateCharacter({
                    powerBonus: e.target.value as PowerBonus,
                  })}
                  options={POWER_BONUS_OPTIONS}
              />
              <Select
                  label="Mend Amount"
                  value={currentCharacter.mendAmount ?? ''}
                  onChange={e => void updateCharacter({
                    mendAmount: e.target.value as MendAmount,
                  })}
                  options={MEND_AMOUNT_OPTIONS}
              />
              <Select
                  label="Rouse Re-roll"
                  value={currentCharacter.rouseReroll ?? ''}
                  onChange={e => void updateCharacter({
                    rouseReroll: e.target.value as RouseReroll,
                  })}
                  options={ROUSE_REROLL_OPTIONS}
              />
            </div>
          </Card>

          <Card title="Merits" className={styles.meritsArea}>
            <div className={styles.traitHeader}>
              <span className={styles.hint}>
                {currentCharacter.merits?.length ?? 0} merit
                {(currentCharacter.merits?.length ?? 0) === 1 ? '' : 's'}
              </span>
              <Button
                  variant="secondary"
                  size="small"
                  onClick={() => setTraitModal({open: true, kind: 'merit'})}
                  disabled={saving}
              >
                + Add Merit
              </Button>
            </div>
            {(currentCharacter.merits ?? []).length === 0 ? (
                <p className={styles.empty}>No merits.</p>
            ) : (
                <ul className={styles.traitList}>
                  {(currentCharacter.merits ?? []).map(merit => (
                      <li key={merit.meritId} className={styles.traitRow}>
                        <button
                            type="button"
                            className={styles.traitInfoButton}
                            onClick={() => setInfoMeritId(merit.meritId)}
                        >
                          <span className={styles.traitName}>
                            {merit.name}
                            <em className={styles.traitMeta}>
                              {merit.category} • {merit.dots ?? merit.points}
                            </em>
                          </span>
                        </button>
                        <button
                            type="button"
                            className={styles.removeButton}
                            onClick={() => removeMerit(merit.meritId)}
                            disabled={saving}
                            aria-label={`Remove ${merit.name}`}
                        >
                          🗑️
                        </button>
                      </li>
                  ))}
                </ul>
            )}
          </Card>

          <Card title="Flaws" className={styles.flawsArea}>
            <div className={styles.traitHeader}>
              <span className={styles.hint}>
                {currentCharacter.flaws?.length ?? 0} flaw
                {(currentCharacter.flaws?.length ?? 0) === 1 ? '' : 's'}
              </span>
              <Button
                  variant="secondary"
                  size="small"
                  onClick={() => setTraitModal({open: true, kind: 'flaw'})}
                  disabled={saving}
              >
                + Add Flaw
              </Button>
            </div>
            {(currentCharacter.flaws ?? []).length === 0 ? (
                <p className={styles.empty}>No flaws.</p>
            ) : (
                <ul className={styles.traitList}>
                  {(currentCharacter.flaws ?? []).map(flaw => (
                      <li key={flaw.flawId} className={styles.traitRow}>
                        <button
                            type="button"
                            className={styles.traitInfoButton}
                            onClick={() => setInfoFlawId(flaw.flawId)}
                        >
                          <span className={styles.traitName}>
                            {flaw.name}
                            <em className={styles.traitMeta}>
                              {flaw.category} • {flaw.dots ?? flaw.points}
                            </em>
                          </span>
                        </button>
                        <button
                            type="button"
                            className={styles.removeButton}
                            onClick={() => removeFlaw(flaw.flawId)}
                            disabled={saving}
                            aria-label={`Remove ${flaw.name}`}
                        >
                          🗑️
                        </button>
                      </li>
                  ))}
                </ul>
            )}
          </Card>

          <Card title="Touchstones" className={styles.touchstonesArea}>
            <div className={styles.traitHeader}>
              <span className={styles.hint}>
                {currentCharacter.touchstones?.length ?? 0} touchstone
                {(currentCharacter.touchstones?.length ?? 0) === 1 ? '' : 's'}
              </span>
              <Button
                  variant="secondary"
                  size="small"
                  onClick={() => setIsTouchstoneModalOpen(true)}
                  disabled={saving}
              >
                + Add Touchstone
              </Button>
            </div>
            {(currentCharacter.touchstones ?? []).length === 0 ? (
                <p className={styles.empty}>No touchstones.</p>
            ) : (
                <ul className={styles.traitList}>
                  {(currentCharacter.touchstones ?? []).map(touchstone => (
                      <li key={touchstone.id} className={styles.traitRow}>
                        <button
                            type="button"
                            className={styles.traitInfoButton}
                            onClick={() => setInfoTouchstoneId(touchstone.id)}
                        >
                          <span className={styles.traitName}>
                            {touchstone.name}
                            {touchstone.conviction && (
                                <em className={styles.traitMeta}>{touchstone.conviction}</em>
                            )}
                          </span>
                        </button>
                        <button
                            type="button"
                            className={styles.removeButton}
                            onClick={() => removeTouchstone(touchstone.id)}
                            disabled={saving}
                            aria-label={`Remove ${touchstone.name}`}
                        >
                          🗑️
                        </button>
                      </li>
                  ))}
                </ul>
            )}
          </Card>

          <Card title="Disciplines" className={styles.disciplinesArea}>
            <div className={styles.disciplinesHeader}>
              <span className={styles.disciplinesHint}>
                Learn disciplines and refine their dot rating.
              </span>
              <Button
                  variant="secondary"
                  size="small"
                  onClick={() => setIsDisciplinePickerOpen(true)}
                  disabled={saving}
              >
                + Add Discipline
              </Button>
            </div>

            {currentCharacter.disciplines.length === 0 ? (
                <p className={styles.empty}>No disciplines learned yet.</p>
            ) : (
                <div className={styles.disciplineList}>
                  {currentCharacter.disciplines.map(discipline => (
                      <div key={discipline.disciplineId} className={styles.discipline}>
                        <div className={styles.disciplineHead}>
                          <div className={styles.disciplineTitle}>
                            <span className={styles.disciplineName}>
                              {discipline.disciplineName}
                            </span>
                            <span className={`${styles.typeBadge}
                              ${styles[`type${discipline.disciplineType}`]}`}>
                              {discipline.disciplineType}
                            </span>
                          </div>
                          <div className={styles.disciplineControls}>
                            <div className={styles.dots} role="group"
                                 aria-label={`${discipline.disciplineName} dots`}>
                              {DOT_VALUES.map(value => (
                                  <button
                                      key={value}
                                      type="button"
                                      className={`${styles.dot}
                                        ${value <= discipline.dots ? styles.dotFilled : ''}`}
                                      onClick={() => updateDisciplineDots(
                                          discipline.disciplineId, value)}
                                      disabled={saving}
                                      aria-label={`Set ${value} dots`}
                                  />
                              ))}
                            </div>
                            <button
                                type="button"
                                className={styles.removeButton}
                                onClick={() => removeDiscipline(discipline.disciplineId)}
                                disabled={saving}
                                aria-label={`Remove ${discipline.disciplineName}`}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                        {discipline.powers.length > 0 && (
                            <div className={styles.powers}>
                              {discipline.powers.map(power => (
                                  <span
                                      key={power.id}
                                      className={styles.power}
                                      title={power.description ?? power.name}
                                  >
                                    {power.name}
                                    <em className={styles.powerLevel}>L{power.level}</em>
                                  </span>
                              ))}
                            </div>
                        )}
                      </div>
                  ))}
                </div>
            )}
          </Card>

          <Card title="Mortal Mask" className={styles.maskArea}>
            {currentCharacter.mask ? (
                <div className={styles.mask}>
                  <div className={styles.maskName}>{currentCharacter.mask.mortalName}</div>
                  {currentCharacter.mask.occupation && (
                      <div className={styles.maskMeta}>{currentCharacter.mask.occupation}</div>
                  )}
                  {currentCharacter.mask.coverStory && (
                      <p className={styles.maskText}>{currentCharacter.mask.coverStory}</p>
                  )}
                  {currentCharacter.mask.description && (
                      <p className={styles.maskText}>{currentCharacter.mask.description}</p>
                  )}
                  <Button
                      variant="secondary"
                      size="small"
                      onClick={() => setIsMaskModalOpen(true)}
                      disabled={saving}
                  >
                    Edit Mask
                  </Button>
                </div>
            ) : (
                <div className={styles.maskEmpty}>
                  <p className={styles.empty}>This vampire wears no mortal mask.</p>
                  <Button
                      variant="secondary"
                      size="small"
                      onClick={() => setIsMaskModalOpen(true)}
                      disabled={saving}
                  >
                    Create Mask
                  </Button>
                </div>
            )}
          </Card>

          <Card title="Chronicle" className={styles.chronicleArea}>
            {chronicle ? (
                <div className={styles.chronicle}>
                  <span className={styles.chronicleTitle}>{chronicle.title}</span>
                  <span className={styles.statusBadge}>{chronicle.status}</span>
                  <span className={styles.chronicleMeta}>
                    {chronicle.characterCount} character
                    {chronicle.characterCount === 1 ? '' : 's'}
                  </span>
                </div>
            ) : (
                <p className={styles.empty}>Chronicle unavailable.</p>
            )}
          </Card>
        </div>

        <DisciplinePickerModal
            isOpen={isDisciplinePickerOpen}
            onClose={() => setIsDisciplinePickerOpen(false)}
        />
        <MortalMaskModal
            isOpen={isMaskModalOpen}
            onClose={() => setIsMaskModalOpen(false)}
        />
        <TraitPickerModal
            isOpen={traitModal.open}
            kind={traitModal.kind}
            onClose={() => setTraitModal({open: false, kind: traitModal.kind})}
        />
        <TouchstoneModal
            isOpen={isTouchstoneModalOpen}
            onClose={() => setIsTouchstoneModalOpen(false)}
        />
        <VtmInfoModal
            isOpen={infoClan !== undefined}
            onClose={() => setInfoClanId(null)}
            title={infoClan?.name ?? ''}
            subtitle={infoClan?.sourcebook}
            description={infoClan?.description}
            sections={[
              {title: 'Clan Curse', body: infoClan?.curse},
              {title: 'Compulsion', body: infoClan?.compulsion},
            ]}
        />
        <VtmInfoModal
            isOpen={infoPredator !== undefined}
            onClose={() => setInfoPredatorId(null)}
            title={infoPredator?.name ?? ''}
            subtitle={infoPredator?.sourcebook}
            description={infoPredator?.description}
            sections={[{title: 'Granted Specialty', body: infoPredator?.grantedSpecialty}]}
        />
        <VtmInfoModal
            isOpen={infoMerit !== undefined}
            onClose={() => setInfoMeritId(null)}
            title={infoMerit?.name ?? ''}
            subtitle={infoMerit?.sourcebook}
            badges={infoMerit ? [infoMerit.category, `${infoMerit.points} pt`] : undefined}
            description={infoMerit?.description}
            sections={[{title: 'Details', body: assignedMerit?.details}]}
        />
        <VtmInfoModal
            isOpen={infoFlaw !== undefined}
            onClose={() => setInfoFlawId(null)}
            title={infoFlaw?.name ?? ''}
            subtitle={infoFlaw?.sourcebook}
            badges={infoFlaw ? [infoFlaw.category, `${infoFlaw.points} pt`] : undefined}
            description={infoFlaw?.description}
            sections={[{title: 'Details', body: assignedFlaw?.details}]}
        />
        <VtmInfoModal
            isOpen={infoTouchstone !== undefined}
            onClose={() => setInfoTouchstoneId(null)}
            title={infoTouchstone?.name ?? ''}
            description={infoTouchstone?.description}
            sections={[{title: 'Conviction', body: infoTouchstone?.conviction}]}
        />
        <ShareCharacterModal
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
            system="VTM5"
            characterId={currentCharacter.id}
            characterName={currentCharacter.name}
        />
      </div>
  );
}
