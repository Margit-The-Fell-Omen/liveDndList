import {useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {SelectionCard} from '@/components/character/wizard/SelectionCard';
import {Button} from '@/components/common/Button';
import {Input, Select, TextArea} from '@/components/common/Input';
import {stripMarkdown} from '@/utils/markdown';
import type {TraitCategory} from '@/types';
import type {VtmDraft} from '../vtmDraft';
import {VtmInfoModal} from '../VtmInfoModal';
import {DOT_VALUES} from '../vtmOptions';
import styles from './VtmWizard.module.css';

interface VtmStepTraitsProps {
  draft: VtmDraft;
  onChange: (patch: Partial<VtmDraft>) => void;
}

interface TraitLike {
  id: number;
  name: string;
  category: TraitCategory;
  points: number;
  description?: string;
  sourcebook?: string;
}

interface TraitAssignmentView {
  id: number;
  dots?: number;
  details?: string;
}

interface TraitSectionProps {
  label: 'Merit' | 'Flaw';
  catalog: TraitLike[];
  assignments: TraitAssignmentView[];
  onToggle: (trait: TraitLike) => void;
  onUpdate: (id: number, patch: {dots?: number; details?: string}) => void;
}

const CATEGORY_ORDER: TraitCategory[] = ['PHYSICAL', 'SOCIAL', 'MENTAL'];

const DOT_OPTIONS = DOT_VALUES.map(value => ({value, label: String(value)}));

function TraitSection({
  label,
  catalog,
  assignments,
  onToggle,
  onUpdate,
}: TraitSectionProps) {
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const focused = catalog.find(trait => trait.id === focusedId);
  const focusedAssignment = assignments.find(assignment => assignment.id === focusedId);
  const grouped = CATEGORY_ORDER
    .map(category => ({
      category,
      items: catalog.filter(trait => trait.category === category),
    }))
    .filter(group => group.items.length > 0);

  const openInfo = (id: number) => {
    setFocusedId(id);
    setIsInfoOpen(true);
  };

  const handleClick = (trait: TraitLike) => {
    openInfo(trait.id);
  };

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{label}s</h3>
      <p className={styles.hint}>
        Click a {label.toLowerCase()} to read its full description. Add or remove it from the popup.
      </p>

      {assignments.length > 0 && (
        <div className={styles.selectedList}>
          {assignments.map(assignment => {
            const trait = catalog.find(item => item.id === assignment.id);
            if (!trait) return null;
            return (
              <button
                key={assignment.id}
                type="button"
                className={styles.selectedChip}
                data-focused={assignment.id === focusedId}
                onClick={() => openInfo(assignment.id)}
              >
                {trait.name} · {assignment.dots ?? trait.points}
              </button>
            );
          })}
        </div>
      )}

      {grouped.map(group => (
        <div key={group.category} className={styles.catalogGroup}>
          <h4 className={styles.subHeading}>{group.category}</h4>
          <div className={styles.catalogGrid}>
            {group.items.map(trait => {
              const isSelected = assignments.some(
                assignment => assignment.id === trait.id,
              );
              return (
                <SelectionCard
                  key={trait.id}
                  title={trait.name}
                  topRight={`${trait.points} pt`}
                  badges={[trait.category]}
                  description={trait.description
                    ? stripMarkdown(trait.description)
                    : undefined}
                  isSelected={isSelected}
                  onClick={() => handleClick(trait)}
                />
              );
            })}
          </div>
        </div>
      ))}

      <VtmInfoModal
        isOpen={isInfoOpen && !!focused}
        onClose={() => setIsInfoOpen(false)}
        title={focused?.name ?? ''}
        subtitle={focused?.sourcebook}
        badges={focused ? [focused.category, `${focused.points} pt`] : undefined}
        description={focused?.description}
      >
        {focusedAssignment ? (
          <>
            <div className={styles.traitControls}>
              <Select
                label="Dots"
                value={focusedAssignment.dots ?? focused?.points ?? 1}
                onChange={e => {
                  if (focused) onUpdate(focused.id, {dots: Number(e.target.value)});
                }}
                options={DOT_OPTIONS}
              />
              <Input
                label="Details"
                value={focusedAssignment.details ?? ''}
                onChange={e => {
                  if (focused) onUpdate(focused.id, {details: e.target.value});
                }}
                placeholder="Optional notes (e.g. chosen specialty)"
                fullWidth
              />
            </div>
            <div className={styles.traitActions}>
              <span className={styles.hint}>Added to your character.</span>
              <Button
                variant="danger"
                size="small"
                onClick={() => focused && onToggle(focused)}
              >
                Remove {label}
              </Button>
            </div>
          </>
        ) : (
          <div className={styles.traitActions}>
            <span className={styles.hint}>Not selected.</span>
            <Button
              variant="secondary"
              size="small"
              onClick={() => focused && onToggle(focused)}
            >
              Add {label}
            </Button>
          </div>
        )}
      </VtmInfoModal>
    </section>
  );
}

export function VtmStepTraits({draft, onChange}: VtmStepTraitsProps) {
  const {merits, flaws} = useVtm();

  const [touchstoneName, setTouchstoneName] = useState('');
  const [touchstoneConviction, setTouchstoneConviction] = useState('');
  const [touchstoneDescription, setTouchstoneDescription] = useState('');
  const [infoTouchstoneIndex, setInfoTouchstoneIndex] = useState<number | null>(null);
  const infoTouchstone = infoTouchstoneIndex !== null
      ? draft.touchstones[infoTouchstoneIndex]
      : undefined;

  const toggleMerit = (trait: TraitLike) => {
    const exists = draft.merits.some(merit => merit.meritId === trait.id);
    if (exists) {
      onChange({merits: draft.merits.filter(merit => merit.meritId !== trait.id)});
    } else {
      onChange({
        merits: [...draft.merits, {meritId: trait.id, dots: trait.points}],
      });
    }
  };

  const updateMerit = (id: number, patch: {dots?: number; details?: string}) => {
    onChange({
      merits: draft.merits.map(merit =>
        merit.meritId === id ? {...merit, ...patch} : merit,
      ),
    });
  };

  const toggleFlaw = (trait: TraitLike) => {
    const exists = draft.flaws.some(flaw => flaw.flawId === trait.id);
    if (exists) {
      onChange({flaws: draft.flaws.filter(flaw => flaw.flawId !== trait.id)});
    } else {
      onChange({
        flaws: [...draft.flaws, {flawId: trait.id, dots: trait.points}],
      });
    }
  };

  const updateFlaw = (id: number, patch: {dots?: number; details?: string}) => {
    onChange({
      flaws: draft.flaws.map(flaw =>
        flaw.flawId === id ? {...flaw, ...patch} : flaw,
      ),
    });
  };

  const addTouchstone = () => {
    const name = touchstoneName.trim();
    if (!name) return;
    onChange({
      touchstones: [
        ...draft.touchstones,
        {
          name,
          conviction: touchstoneConviction.trim() || undefined,
          description: touchstoneDescription.trim() || undefined,
        },
      ],
    });
    setTouchstoneName('');
    setTouchstoneConviction('');
    setTouchstoneDescription('');
  };

  const removeTouchstone = (index: number) => {
    onChange({
      touchstones: draft.touchstones.filter((_, i) => i !== index),
    });
  };

  return (
    <div className={styles.step}>
      <TraitSection
        label="Merit"
        catalog={merits}
        assignments={draft.merits.map(merit => ({
          id: merit.meritId,
          dots: merit.dots,
          details: merit.details,
        }))}
        onToggle={toggleMerit}
        onUpdate={updateMerit}
      />

      <TraitSection
        label="Flaw"
        catalog={flaws}
        assignments={draft.flaws.map(flaw => ({
          id: flaw.flawId,
          dots: flaw.dots,
          details: flaw.details,
        }))}
        onToggle={toggleFlaw}
        onUpdate={updateFlaw}
      />

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Touchstones</h3>
        <p className={styles.hint}>
          Mortals who anchor your Convictions. You can add several.
        </p>

        {draft.touchstones.length > 0 && (
          <div className={styles.touchstoneList}>
            {draft.touchstones.map((touchstone, index) => (
              <div key={`${touchstone.name}-${index}`} className={styles.touchstoneItem}>
                <button
                  type="button"
                  className={styles.touchstoneInfo}
                  onClick={() => setInfoTouchstoneIndex(index)}
                >
                  <span className={styles.touchstoneName}>{touchstone.name}</span>
                  {touchstone.conviction && (
                    <span className={styles.touchstoneMeta}>{touchstone.conviction}</span>
                  )}
                  {touchstone.description && (
                    <span className={styles.touchstoneMeta}>{touchstone.description}</span>
                  )}
                </button>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => removeTouchstone(index)}
                  aria-label={`Remove ${touchstone.name}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={styles.touchstoneForm}>
          <Input
            label="Name"
            value={touchstoneName}
            onChange={e => setTouchstoneName(e.target.value)}
            placeholder="e.g. Sarah, my sister"
            fullWidth
          />
          <Input
            label="Conviction"
            value={touchstoneConviction}
            onChange={e => setTouchstoneConviction(e.target.value)}
            placeholder="e.g. Family comes first"
            fullWidth
          />
        </div>
        <TextArea
          label="Description"
          value={touchstoneDescription}
          onChange={e => setTouchstoneDescription(e.target.value)}
          placeholder="Relationship and details"
          rows={2}
          fullWidth
        />
        <div>
          <Button
            variant="secondary"
            size="small"
            onClick={addTouchstone}
            disabled={!touchstoneName.trim()}
          >
            + Add Touchstone
          </Button>
        </div>
      </section>

      <VtmInfoModal
        isOpen={infoTouchstoneIndex !== null && !!infoTouchstone}
        onClose={() => setInfoTouchstoneIndex(null)}
        title={infoTouchstone?.name ?? ''}
        description={infoTouchstone?.description}
        sections={[{title: 'Conviction', body: infoTouchstone?.conviction}]}
      />
    </div>
  );
}
