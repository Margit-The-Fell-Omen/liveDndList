import {Card} from '@/components/common/Card';
import {MarkdownContent} from '@/components/common/MarkdownContent';
import {ALIGNMENT_OPTIONS, ABILITIES, SKILLS} from '@/utils/constants';
import {formatModifier} from '@/utils/helpers';
import type {Character} from '@/types';
import styles from './PublicCharacterView.module.css';

interface PublicDndCharacterViewProps {
  character: Character;
}

const humanize = (value?: string): string => {
  if (!value) return '—';
  return value.toLowerCase().replace(/[-_]/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const MetaChip = ({label, value}: { label: string; value: string }) => (
    <div className={styles.metaChip}>
      <span className={styles.metaLabel}>{label}</span>
      <span className={styles.metaValue}>{value}</span>
    </div>
);

export function PublicDndCharacterView({character}: PublicDndCharacterViewProps) {
  const classesInfo = character.classesInfo ?? [];
  const speedEntries = Object.entries(character.speeds ?? {});
  const hitDiceEntries = Object.values(character.hitDice ?? {});
  const skills = character.skills ?? [];
  const savingThrowProficiencies = character.savingThrowProficiencies ?? [];
  const equipment = character.equipment ?? [];
  const spells = character.spells ?? [];
  const actions = character.actions ?? [];
  const characterFeatures = character.features ?? [];
  const customFeatures = character.customFeatures ?? [];

  const systemLabel = character.characterType === 'DND24' ? 'D&D 2024' : 'D&D 2014';
  const alignment = ALIGNMENT_OPTIONS.find(option => option.value === character.alignment)?.label
      ?? humanize(character.alignment);
  const classDisplay = classesInfo.length > 0
      ? classesInfo
          .map(entry => `${humanize(entry.classKey)} ${entry.level}`)
          .join(' / ')
      : `Level ${character.totalLevel}`;
  const speedDisplay = speedEntries
      .filter(([, value]) => value > 0)
      .map(([key, value]) => `${humanize(key)} ${value} ft.`)
      .join(', ') || '—';
  const hitDiceDisplay = hitDiceEntries
      .map(entry => `${entry.count}${entry.die}`)
      .join(', ') || '—';

  const skillMap = new Map(skills.map(skill => [skill.skillType, skill]));
  const saves = savingThrowProficiencies.map(type => {
    const ability = ABILITIES.find(candidate => candidate.name.toUpperCase() === type);
    return ability?.name ?? humanize(type);
  });

  const features = [
    ...characterFeatures.map(feature => ({
      key: `feature-${feature.id}`,
      name: feature.name,
      source: feature.sourceLabel,
      description: feature.description,
    })),
    ...customFeatures.map(feature => ({
      key: `custom-${feature.id}`,
      name: feature.name,
      source: 'Custom',
      description: feature.description,
    })),
  ];

  const storyItems = [
    {label: 'Backstory', value: character.backstory},
    {label: 'Personality Traits', value: character.personalityTraits},
    {label: 'Ideals', value: character.ideals},
    {label: 'Bonds', value: character.bonds},
    {label: 'Flaws', value: character.flaws},
    {label: 'Notes', value: character.notes},
  ].filter(item => item.value && item.value.trim().length > 0);

  const currency = character.currency;
  const currencyDisplay = currency ? [
    {label: 'pp', value: currency.platinum},
    {label: 'gp', value: currency.gold},
    {label: 'ep', value: currency.electrum},
    {label: 'sp', value: currency.silver},
    {label: 'cp', value: currency.copper},
  ].filter(item => item.value > 0).map(item => `${item.value} ${item.label}`).join(', ') : '';

  const statItems = [
    {label: 'Level', value: character.totalLevel},
    {label: 'Hit Points', value: `${character.currentHitPoints} / ${character.maxHitPoints}`},
    {label: 'Armor Class', value: character.armorClass},
    {label: 'Initiative', value: formatModifier(character.initiative)},
    {label: 'Proficiency', value: formatModifier(character.proficiencyBonus)},
    {label: 'Speed', value: speedDisplay},
    {label: 'Hit Dice', value: hitDiceDisplay},
    {label: 'Size', value: humanize(character.size)},
    {label: 'Creature Type', value: humanize(character.creatureType)},
  ];

  return (
      <div className={styles.view}>
        <header className={styles.hero}>
          <div className={styles.heroTop}>
            <h1 className={styles.name}>{character.name}</h1>
            <span className={styles.systemBadge}>{systemLabel}</span>
          </div>
          <div className={styles.metaRow}>
            <MetaChip label="Class & Level" value={classDisplay}/>
            <MetaChip label="Race" value={humanize(character.raceKey)}/>
            <MetaChip label="Background" value={humanize(character.backgroundKey)}/>
            <MetaChip label="Alignment" value={alignment}/>
          </div>
        </header>

        <div className={styles.grid}>
          <Card title="Combat">
            <div className={styles.statGrid}>
              {statItems.map(item => (
                  <div key={item.label} className={styles.stat}>
                    <span className={styles.statLabel}>{item.label}</span>
                    <span className={styles.statValue}>{item.value}</span>
                  </div>
              ))}
            </div>
          </Card>

          <Card title="Ability Scores">
            <div className={styles.abilityGrid}>
              {ABILITIES.map(ability => {
                const score = character.abilityScores[ability.key];
                const modifier = character.abilityScores[
                    `${ability.key}Modifier` as keyof typeof character.abilityScores
                    ];
                return (
                    <div key={ability.key} className={styles.ability}>
                      <span className={styles.abilityName}>{ability.abbr}</span>
                      <span className={styles.abilityModifier}>
                        {formatModifier(Number(modifier))}
                      </span>
                      <span className={styles.abilityScore}>{Number(score)}</span>
                    </div>
                );
              })}
            </div>
          </Card>

          <Card title="Saving Throws">
            {saves.length === 0 ? (
                <p className={styles.empty}>No saving throw proficiencies.</p>
            ) : (
                <ul className={styles.list}>
                  {saves.map(save => (
                      <li key={save} className={styles.listItem}>
                        <span className={styles.listName}>{save}</span>
                        <span className={styles.listMeta}>Proficient</span>
                      </li>
                  ))}
                </ul>
            )}
          </Card>

          <Card title="Skills" className={styles.wide}>
            <div className={`${styles.list} ${styles.skillList}`}>
              {SKILLS.map(skill => {
                const skillData = skillMap.get(skill.key);
                const markers = [
                  skillData?.proficient ? 'P' : null,
                  skillData?.expertise ? 'E' : null,
                ].filter(Boolean).join(' ');
                return (
                    <div key={skill.key} className={styles.listItem}>
                      <span className={styles.listName}>{skill.name}</span>
                      <span className={styles.listMeta}>
                        {formatModifier(skillData?.totalBonus ?? 0)}
                        {markers ? ` · ${markers}` : ''}
                      </span>
                    </div>
                );
              })}
            </div>
          </Card>

          <Card title="Equipment" className={styles.wide}>
            {equipment.length === 0 ? (
                <p className={styles.empty}>No equipment.</p>
            ) : (
                <ul className={styles.list}>
                  {equipment.map(item => {
                    const details = [
                      humanize(item.type),
                      item.equipped ? 'Equipped' : null,
                      item.damage,
                      item.armorClass ? `AC ${item.armorClass}` : null,
                    ].filter(Boolean).join(' · ');
                    return (
                        <li key={item.id} className={styles.listItem}>
                          <span className={styles.listName}>
                            {item.quantity > 1 ? `${item.quantity}× ` : ''}{item.name}
                          </span>
                          <span className={styles.listMeta}>{details}</span>
                        </li>
                    );
                  })}
                </ul>
            )}
            {currencyDisplay && (
                <p className={styles.description}>Currency: {currencyDisplay}</p>
            )}
          </Card>

          <Card title="Spells" className={styles.wide}>
            {spells.length === 0 ? (
                <p className={styles.empty}>No spells.</p>
            ) : (
                <div className={styles.featureList}>
                  {spells.map(spell => (
                      <div key={spell.id} className={styles.featureItem}>
                        <div className={styles.disciplineHead}>
                          <span className={styles.featureName}>{spell.name}</span>
                          <span className={styles.disciplineMeta}>
                            {spell.level === 0 ? 'Cantrip' : `Level ${spell.level}`}
                            {' · '}{humanize(spell.school)}
                          </span>
                        </div>
                        <span className={styles.description}>
                          {spell.castingTime} · {spell.range} · {spell.duration}
                          {spell.concentration ? ' · Concentration' : ''}
                          {spell.ritual ? ' · Ritual' : ''}
                        </span>
                      </div>
                  ))}
                </div>
            )}
          </Card>

          {actions.length > 0 && (
              <Card title="Actions" className={styles.wide}>
                <div className={styles.featureList}>
                  {actions.map((action, index) => (
                      <div key={`${action.name}-${index}`} className={styles.featureItem}>
                        <div className={styles.disciplineHead}>
                          <span className={styles.featureName}>{action.name}</span>
                          <span className={styles.disciplineMeta}>
                            {humanize(action.kind)}
                          </span>
                        </div>
                        <MarkdownContent text={action.description}/>
                      </div>
                  ))}
                </div>
              </Card>
          )}

          <Card title="Features & Traits" className={styles.wide}>
            {features.length === 0 ? (
                <p className={styles.empty}>No features.</p>
            ) : (
                <div className={styles.featureList}>
                  {features.map(feature => (
                      <div key={feature.key} className={styles.featureItem}>
                        <div>
                          <span className={styles.featureName}>{feature.name}</span>
                          {feature.source && (
                              <span className={styles.featureSource}>{feature.source}</span>
                          )}
                        </div>
                        <MarkdownContent text={feature.description}/>
                      </div>
                  ))}
                </div>
            )}
          </Card>

          {storyItems.length > 0 && (
              <Card title="Story" className={styles.wide}>
                {storyItems.map(item => (
                    <div key={item.label} className={styles.storyBlock}>
                      <h4 className={styles.storyLabel}>{item.label}</h4>
                      <p className={styles.storyText}>{item.value}</p>
                    </div>
                ))}
              </Card>
          )}
        </div>
      </div>
  );
}
