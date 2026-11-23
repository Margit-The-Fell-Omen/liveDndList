import {useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {SelectionCard} from '@/components/character/wizard/SelectionCard';
import {Input, Select} from '@/components/common/Input';
import {stripMarkdown} from '@/utils/markdown';
import type {
  BloodSeverity,
  BloodSurge,
  FeedingPenalty,
  MendAmount,
  PowerBonus,
  RouseReroll,
} from '@/types';
import type {VtmDraft} from '../vtmDraft';
import {VtmInfoModal} from '../VtmInfoModal';
import {
  BLOOD_SEVERITY_OPTIONS,
  BLOOD_SURGE_OPTIONS,
  clampInt,
  FEEDING_PENALTY_OPTIONS,
  MEND_AMOUNT_OPTIONS,
  POWER_BONUS_OPTIONS,
  ROUSE_REROLL_OPTIONS,
} from '../vtmOptions';
import styles from './VtmWizard.module.css';

interface VtmStepClanBloodProps {
  draft: VtmDraft;
  onChange: (patch: Partial<VtmDraft>) => void;
}

const toInt = (raw: string): number => {
  const parsed = parseInt(raw, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const NONE = {value: '', label: '— None —'};

export function VtmStepClanBlood({draft, onChange}: VtmStepClanBloodProps) {
  const {clans, predatorTypes} = useVtm();

  const [infoClanId, setInfoClanId] = useState<number | null>(null);
  const [infoPredatorId, setInfoPredatorId] = useState<number | null>(null);
  const infoClan = clans.find(clan => clan.id === infoClanId);
  const infoPredator = predatorTypes.find(predator => predator.id === infoPredatorId);

  return (
    <div className={styles.step}>
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Clan</h3>
        <p className={styles.hint}>
          Choose your clan. Select a card to read its full description, curse and compulsion.
        </p>
        <div className={styles.catalogGrid}>
          {clans.map(clan => {
            const selected = draft.clanId === clan.id;
            return (
              <SelectionCard
                key={clan.id}
                title={clan.name}
                topRight={clan.sourcebook}
                description={clan.description ? stripMarkdown(clan.description) : undefined}
                isSelected={selected}
                onClick={() => {
                  onChange({clanId: clan.id});
                  setInfoClanId(clan.id);
                }}
              />
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Predator Type</h3>
        <p className={styles.hint}>
          How do you hunt? Select a card to read the full description and its granted specialty.
        </p>
        <div className={styles.catalogGrid}>
          {predatorTypes.map(predatorType => {
            const selected = draft.predatorTypeId === predatorType.id;
            return (
              <SelectionCard
                key={predatorType.id}
                title={predatorType.name}
                topRight={predatorType.sourcebook}
                description={predatorType.description
                  ? stripMarkdown(predatorType.description)
                  : undefined}
                isSelected={selected}
                onClick={() => {
                  onChange({predatorTypeId: predatorType.id});
                  setInfoPredatorId(predatorType.id);
                }}
              />
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Blood</h3>
        <p className={styles.hint}>Derived blood traits can be fine-tuned later on the sheet.</p>
        <div className={styles.bloodGrid}>
          <Input
            label="Blood Potency"
            type="number"
            min={0}
            max={10}
            value={draft.bloodPotency}
            onChange={e => onChange({bloodPotency: clampInt(toInt(e.target.value), 0, 10)})}
          />
          <Input
            label="Hunger"
            type="number"
            min={0}
            max={5}
            value={draft.hunger}
            onChange={e => onChange({hunger: clampInt(toInt(e.target.value), 0, 5)})}
          />
          <Select
            label="Blood Surge"
            value={draft.bloodSurge}
            onChange={e => onChange({bloodSurge: e.target.value as BloodSurge | ''})}
            options={[NONE, ...BLOOD_SURGE_OPTIONS]}
          />
          <Select
            label="Bane Severity"
            value={draft.bloodSeverity}
            onChange={e => onChange({bloodSeverity: e.target.value as BloodSeverity | ''})}
            options={[NONE, ...BLOOD_SEVERITY_OPTIONS]}
          />
          <Select
            label="Feeding Penalty"
            value={draft.feedingPenalty}
            onChange={e => onChange({feedingPenalty: e.target.value as FeedingPenalty | ''})}
            options={[NONE, ...FEEDING_PENALTY_OPTIONS]}
          />
          <Select
            label="Power Bonus"
            value={draft.powerBonus}
            onChange={e => onChange({powerBonus: e.target.value as PowerBonus | ''})}
            options={[NONE, ...POWER_BONUS_OPTIONS]}
          />
          <Select
            label="Mend Amount"
            value={draft.mendAmount}
            onChange={e => onChange({mendAmount: e.target.value as MendAmount | ''})}
            options={[NONE, ...MEND_AMOUNT_OPTIONS]}
          />
          <Select
            label="Rouse Re-roll"
            value={draft.rouseReroll}
            onChange={e => onChange({rouseReroll: e.target.value as RouseReroll | ''})}
            options={[NONE, ...ROUSE_REROLL_OPTIONS]}
          />
        </div>
      </section>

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
    </div>
  );
}
