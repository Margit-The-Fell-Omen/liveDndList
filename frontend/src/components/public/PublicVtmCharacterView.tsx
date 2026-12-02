import {Card} from '@/components/common/Card';
import {VtmDotRating} from '@/components/vtm/VtmDotRating';
import {
  ATTRIBUTE_GROUPS,
  DEFAULT_ATTRIBUTES,
  DEFAULT_SKILLS,
  SKILL_GROUPS,
} from '@/components/vtm/vtmOptions';
import type {VtmCharacter} from '@/types';
import styles from './PublicCharacterView.module.css';

interface PublicVtmCharacterViewProps {
  character: VtmCharacter;
}

const humanize = (value?: string): string => {
  if (!value) return '—';
  return value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const MetaChip = ({label, value}: { label: string; value: string }) => (
    <div className={styles.metaChip}>
      <span className={styles.metaLabel}>{label}</span>
      <span className={styles.metaValue}>{value}</span>
    </div>
);

export function PublicVtmCharacterView({character}: PublicVtmCharacterViewProps) {
  const attributes = character.attributes ?? DEFAULT_ATTRIBUTES;
  const skills = character.skills ?? DEFAULT_SKILLS;
  const disciplines = character.disciplines ?? [];
  const merits = character.merits ?? [];
  const flaws = character.flaws ?? [];
  const touchstones = character.touchstones ?? [];
  const mask = character.mask;

  const identityItems = [
    {label: 'Ambition', value: character.ambition},
    {label: 'Desire', value: character.desire},
  ].filter(item => item.value);

  const statItems = [
    {label: 'Generation', value: character.generation},
    {label: 'Humanity', value: character.humanity},
    {label: 'Blood Potency', value: character.bloodPotency},
    {label: 'Hunger', value: character.hunger},
    {label: 'Health', value: character.health},
    {label: 'Willpower', value: character.willpower},
    {label: 'Experience', value: character.experience},
  ];

  const bloodItems = [
    {label: 'Blood Surge', value: humanize(character.bloodSurge)},
    {label: 'Bane Severity', value: humanize(character.bloodSeverity)},
    {label: 'Feeding Penalty', value: humanize(character.feedingPenalty)},
    {label: 'Power Bonus', value: humanize(character.powerBonus)},
    {label: 'Mend Amount', value: humanize(character.mendAmount)},
    {label: 'Rouse Re-roll', value: humanize(character.rouseReroll)},
  ];

  return (
      <div className={styles.view}>
        <header className={styles.hero}>
          <div className={styles.heroTop}>
            <h1 className={styles.name}>{character.name}</h1>
            <span className={`${styles.systemBadge} ${styles.vtmBadge}`}>
              Vampire: The Masquerade 5e
            </span>
          </div>
          <div className={styles.metaRow}>
            <MetaChip label="Clan" value={character.clanName ?? '—'}/>
            <MetaChip label="Predator Type" value={character.predatorTypeName ?? '—'}/>
            {character.concept && <MetaChip label="Concept" value={character.concept}/>}
            {character.sire && <MetaChip label="Sire" value={character.sire}/>}
          </div>
        </header>

        <div className={styles.grid}>
          <Card title="Kindred">
            <div className={styles.statGrid}>
              {statItems.map(item => (
                  <div key={item.label} className={styles.stat}>
                    <span className={styles.statLabel}>{item.label}</span>
                    <span className={styles.statValue}>{item.value ?? '—'}</span>
                  </div>
              ))}
            </div>
          </Card>

          <Card title="Blood">
            <div className={styles.statGrid}>
              {bloodItems.map(item => (
                  <div key={item.label} className={styles.stat}>
                    <span className={styles.statLabel}>{item.label}</span>
                    <span className={styles.statValue}>{item.value}</span>
                  </div>
              ))}
            </div>
          </Card>

          {identityItems.length > 0 && (
              <Card title="Identity" className={styles.wide}>
                <div className={styles.statGrid}>
                  {identityItems.map(item => (
                      <div key={item.label} className={styles.stat}>
                        <span className={styles.statLabel}>{item.label}</span>
                        <span className={styles.statValue}>{item.value}</span>
                      </div>
                  ))}
                </div>
              </Card>
          )}

          <Card title="Attributes" className={styles.wide}>
            <div className={styles.dotGroups}>
              {ATTRIBUTE_GROUPS.map(group => (
                  <div key={group.title} className={styles.dotGroup}>
                    <div className={styles.groupTitle}>{group.title}</div>
                    {group.fields.map(field => (
                        <div key={field.key} className={styles.dotRow}>
                          <span className={styles.dotLabel}>{field.label}</span>
                          <VtmDotRating value={attributes[field.key]} label={field.label}/>
                        </div>
                    ))}
                  </div>
              ))}
            </div>
          </Card>

          <Card title="Skills" className={styles.wide}>
            <div className={styles.dotGroups}>
              {SKILL_GROUPS.map(group => (
                  <div key={group.title} className={styles.dotGroup}>
                    <div className={styles.groupTitle}>{group.title}</div>
                    {group.fields.map(field => (
                        <div key={field.key} className={styles.dotRow}>
                          <span className={styles.dotLabel}>{field.label}</span>
                          <VtmDotRating value={skills[field.key]} label={field.label}/>
                        </div>
                    ))}
                  </div>
              ))}
            </div>
          </Card>

          <Card title="Disciplines" className={styles.wide}>
            {disciplines.length === 0 ? (
                <p className={styles.empty}>No disciplines learned.</p>
            ) : (
                <div className={styles.disciplineList}>
                  {disciplines.map(discipline => (
                      <div key={discipline.disciplineId} className={styles.disciplineItem}>
                        <div className={styles.disciplineHead}>
                          <span className={styles.disciplineName}>{discipline.disciplineName}</span>
                          <span className={styles.disciplineMeta}>
                            {humanize(discipline.disciplineType)}
                          </span>
                          <VtmDotRating
                              value={discipline.dots}
                              label={`${discipline.disciplineName} dots`}
                          />
                        </div>
                        {discipline.powers.length > 0 && (
                            <div className={styles.powerList}>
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

          <Card title="Merits">
            {merits.length === 0 ? (
                <p className={styles.empty}>No merits.</p>
            ) : (
                <ul className={styles.list}>
                  {merits.map(merit => (
                      <li key={merit.meritId} className={styles.listItem}>
                        <span className={styles.listName}>{merit.name}</span>
                        <span className={styles.listMeta}>
                          {humanize(merit.category)} · {merit.dots ?? merit.points}
                        </span>
                      </li>
                  ))}
                </ul>
            )}
          </Card>

          <Card title="Flaws">
            {flaws.length === 0 ? (
                <p className={styles.empty}>No flaws.</p>
            ) : (
                <ul className={styles.list}>
                  {flaws.map(flaw => (
                      <li key={flaw.flawId} className={styles.listItem}>
                        <span className={styles.listName}>{flaw.name}</span>
                        <span className={styles.listMeta}>
                          {humanize(flaw.category)} · {flaw.dots ?? flaw.points}
                        </span>
                      </li>
                  ))}
                </ul>
            )}
          </Card>

          <Card title="Touchstones">
            {touchstones.length === 0 ? (
                <p className={styles.empty}>No touchstones.</p>
            ) : (
                <div className={styles.featureList}>
                  {touchstones.map(touchstone => (
                      <div key={touchstone.id} className={styles.featureItem}>
                        <span className={styles.featureName}>{touchstone.name}</span>
                        {touchstone.conviction && (
                            <span className={styles.description}>{touchstone.conviction}</span>
                        )}
                        {touchstone.description && (
                            <span className={styles.description}>{touchstone.description}</span>
                        )}
                      </div>
                  ))}
                </div>
            )}
          </Card>

          {mask && (
              <Card title="Mortal Mask" className={styles.wide}>
                <div className={styles.statGrid}>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Mortal Name</span>
                    <span className={styles.statValue}>{mask.mortalName}</span>
                  </div>
                  {mask.occupation && (
                      <div className={styles.stat}>
                        <span className={styles.statLabel}>Occupation</span>
                        <span className={styles.statValue}>{mask.occupation}</span>
                      </div>
                  )}
                </div>
                {mask.coverStory && <p className={styles.description}>{mask.coverStory}</p>}
                {mask.description && <p className={styles.description}>{mask.description}</p>}
              </Card>
          )}
        </div>
      </div>
  );
}
