import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Input, Select} from '@/components/common/Input';
import {Button} from '@/components/common/Button';
import type {VtmDraft} from '../vtmDraft';
import {ATTRIBUTE_GROUPS, clampInt, SKILL_GROUPS} from '../vtmOptions';
import {VtmDotRating} from '../VtmDotRating';
import styles from './VtmWizard.module.css';

interface VtmStepIdentityProps {
  draft: VtmDraft;
  onChange: (patch: Partial<VtmDraft>) => void;
}

const toInt = (raw: string): number => {
  const parsed = parseInt(raw, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const toClamped = (raw: string, min: number, max?: number): number =>
  clampInt(toInt(raw), min, max);

export function VtmStepIdentity({draft, onChange}: VtmStepIdentityProps) {
  const {chronicles, createChronicle} = useVtm();

  const [newChronicleTitle, setNewChronicleTitle] = useState('');
  const [creatingChronicle, setCreatingChronicle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (draft.chronicleId === '' && chronicles.length > 0) {
      onChange({chronicleId: chronicles[0].id});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chronicles, draft.chronicleId]);

  const chronicleOptions = chronicles.map(chronicle => ({
    value: chronicle.id,
    label: chronicle.title,
  }));

  const handleCreateChronicle = async () => {
    if (!newChronicleTitle.trim()) {
      setError('Enter a title for the new chronicle.');
      return;
    }
    setCreatingChronicle(true);
    setError(null);
    try {
      const created = await createChronicle({title: newChronicleTitle.trim()});
      onChange({chronicleId: created.id});
      setNewChronicleTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create chronicle.');
    } finally {
      setCreatingChronicle(false);
    }
  };

  return (
    <div className={styles.step}>
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Chronicle</h3>
        {chronicles.length > 0 ? (
          <Select
            label="Chronicle"
            value={draft.chronicleId}
            onChange={e => onChange({chronicleId: Number(e.target.value)})}
            options={chronicleOptions}
          />
        ) : (
          <p className={styles.hint}>
            You have no chronicles yet. Create one to hold your vampire.
          </p>
        )}
        <div className={styles.inlineRow}>
          <Input
            label="New chronicle"
            placeholder="e.g. Night over Chicago"
            value={newChronicleTitle}
            onChange={e => setNewChronicleTitle(e.target.value)}
          />
          <Button
            variant="secondary"
            onClick={handleCreateChronicle}
            disabled={creatingChronicle || !newChronicleTitle.trim()}
          >
            {creatingChronicle ? 'Adding...' : 'Add'}
          </Button>
        </div>
        {error && <span className={styles.errorText}>{error}</span>}
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Identity</h3>
        <div className={styles.identityGrid}>
          <Input
            label="Name"
            placeholder="Character name"
            value={draft.name}
            onChange={e => onChange({name: e.target.value})}
            required
            fullWidth
          />
          <Input
            label="Sire"
            placeholder="Who Embraced you?"
            value={draft.sire}
            onChange={e => onChange({sire: e.target.value})}
            fullWidth
          />
          <Input
            label="Concept"
            placeholder="Night-shift courier"
            value={draft.concept}
            onChange={e => onChange({concept: e.target.value})}
            fullWidth
          />
          <Input
            label="Ambition"
            placeholder="What do you want?"
            value={draft.ambition}
            onChange={e => onChange({ambition: e.target.value})}
            fullWidth
          />
          <Input
            label="Desire"
            placeholder="What do you hunger for?"
            value={draft.desire}
            onChange={e => onChange({desire: e.target.value})}
            fullWidth
          />
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Stats</h3>
        <div className={styles.statGrid}>
          <Input
            label="Generation"
            type="number"
            min={1}
            max={16}
            value={draft.generation}
            onChange={e => onChange({generation: toClamped(e.target.value, 1, 16)})}
          />
          <Input
            label="Humanity"
            type="number"
            min={0}
            max={10}
            value={draft.humanity}
            onChange={e => onChange({humanity: toClamped(e.target.value, 0, 10)})}
          />
          <Input
            label="Experience"
            type="number"
            min={0}
            value={draft.experience}
            onChange={e => onChange({experience: toClamped(e.target.value, 0)})}
          />
          <Input
            label="Health"
            type="number"
            min={0}
            value={draft.health}
            onChange={e => onChange({health: toClamped(e.target.value, 0)})}
          />
          <Input
            label="Willpower"
            type="number"
            min={0}
            value={draft.willpower}
            onChange={e => onChange({willpower: toClamped(e.target.value, 0)})}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Attributes</h3>
        <p className={styles.hint}>Dot ratings from 0 to 5.</p>
        <div className={styles.attributeGroups}>
          {ATTRIBUTE_GROUPS.map(group => (
            <div key={group.title} className={styles.groupBlock}>
              <div className={styles.groupTitle}>{group.title}</div>
              <div className={styles.attributeList}>
                {group.fields.map(field => (
                  <div key={field.key} className={styles.attributeRow}>
                    <span className={styles.attributeLabel}>{field.label}</span>
                    <VtmDotRating
                      value={draft.attributes[field.key]}
                      label={field.label}
                      onChange={value => onChange({
                        attributes: {...draft.attributes, [field.key]: value},
                      })}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Skills</h3>
        <div className={styles.skillGroups}>
          {SKILL_GROUPS.map(group => (
            <div key={group.title} className={styles.groupBlock}>
              <div className={styles.groupTitle}>{group.title}</div>
              <div className={styles.skillList}>
                {group.fields.map(field => (
                  <div key={field.key} className={styles.skillRow}>
                    <span className={styles.skillLabel}>{field.label}</span>
                    <VtmDotRating
                      value={draft.skills[field.key]}
                      label={field.label}
                      onChange={value => onChange({
                        skills: {...draft.skills, [field.key]: value},
                      })}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
