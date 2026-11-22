import {type ChangeEvent, useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Card} from '@/components/common/Card';
import {Button} from '@/components/common/Button';
import {Input} from '@/components/common/Input';
import {useDebouncedCallback} from '@/hooks/useDebounce';
import {DisciplinePickerModal} from './DisciplinePickerModal';
import {MortalMaskModal} from './MortalMaskModal';
import type {VtmAttributes, VtmCharacterRequest, VtmSkills} from '@/types';
import styles from './VtmCharacterSheet.module.css';

const DOT_VALUES = [1, 2, 3, 4, 5];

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

const clampRating = (raw: string): number => {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed)) return 0;
  return Math.min(5, Math.max(0, parsed));
};

export function VtmCharacterSheet() {
  const {
    currentCharacter,
    chronicles,
    saving,
    updateCharacter,
    updateDisciplineDots,
    removeDiscipline,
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

  const [isDisciplinePickerOpen, setIsDisciplinePickerOpen] = useState(false);
  const [isMaskModalOpen, setIsMaskModalOpen] = useState(false);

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
    setter(raw);
    const parsed = parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      debouncedUpdate({[key]: parsed});
    }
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

  const handleAttributeChange = (key: keyof VtmAttributes) =>
      (event: ChangeEvent<HTMLInputElement>) => {
        const next = {...attributesDraft, [key]: clampRating(event.target.value)};
        setAttributesDraft(next);
        debouncedUpdate({attributes: next});
      };

  const handleSkillChange = (key: keyof VtmSkills) =>
      (event: ChangeEvent<HTMLInputElement>) => {
        const next = {...skillsDraft, [key]: clampRating(event.target.value)};
        setSkillsDraft(next);
        debouncedUpdate({skills: next});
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
            </div>
            <div className={styles.chipRow}>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>Clan</span>
                <span className={styles.chipValue}>{currentCharacter.clanName ?? '—'}</span>
              </div>
              <div className={styles.chip}>
                <span className={styles.chipLabel}>Predator Type</span>
                <span className={styles.chipValue}>
                  {currentCharacter.predatorTypeName ?? '—'}
                </span>
              </div>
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
          </Card>

          <Card title="Attributes" className={styles.attributesArea}>
            <div className={styles.attributeGroups}>
              {ATTRIBUTE_GROUPS.map(group => (
                  <div key={group.title} className={styles.attributeGroup}>
                    <div className={styles.groupTitle}>{group.title}</div>
                    <div className={styles.attributeGrid}>
                      {group.fields.map(field => (
                          <div key={field.key} className={styles.attributeTile}>
                            <label className={styles.attributeLabel}>{field.label}</label>
                            <Input
                                type="number"
                                min={0}
                                max={5}
                                value={attributesDraft[field.key]}
                                onChange={handleAttributeChange(field.key)}
                                className={styles.attributeInput}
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
                            <Input
                                type="number"
                                min={0}
                                max={5}
                                value={skillsDraft[field.key]}
                                onChange={handleSkillChange(field.key)}
                                className={styles.skillInput}
                            />
                          </div>
                      ))}
                    </div>
                  </div>
              ))}
            </div>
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
      </div>
  );
}
