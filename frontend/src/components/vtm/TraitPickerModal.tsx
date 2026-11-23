import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {Input, Select} from '@/components/common/Input';
import {VtmCatalogPickerLayout} from './VtmCatalogPickerLayout';
import {VtmDetailPanel} from './VtmDetailPanel';
import {DOT_VALUES} from './vtmOptions';
import styles from './TraitPickerModal.module.css';

interface TraitPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  kind: 'merit' | 'flaw';
}

const DOT_OPTIONS = DOT_VALUES.map(value => ({value, label: String(value)}));

export function TraitPickerModal({isOpen, onClose, kind}: TraitPickerModalProps) {
  const {currentCharacter, merits, flaws, saving, addMerit, addFlaw} = useVtm();

  const catalog = kind === 'merit' ? merits : flaws;
  const ownedIds = new Set(
      kind === 'merit'
          ? (currentCharacter?.merits ?? []).map(m => m.meritId)
          : (currentCharacter?.flaws ?? []).map(f => f.flawId));
  const available = catalog.filter(trait => !ownedIds.has(trait.id));

  const [traitId, setTraitId] = useState<number | ''>('');
  const [dots, setDots] = useState(1);
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const first = available[0];
    setTraitId(first?.id ?? '');
    setDots(first?.points ?? 1);
    setDetails('');
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const selected = catalog.find(trait => trait.id === traitId);

  const handleTraitChange = (id: number) => {
    setTraitId(id);
    const trait = catalog.find(item => item.id === id);
    if (trait) setDots(trait.points);
  };

  const handleSubmit = async () => {
    if (traitId === '') {
      setError(`Select a ${kind} to add.`);
      return;
    }
    setError(null);
    try {
      if (kind === 'merit') {
        await addMerit({meritId: traitId, dots, details: details.trim() || undefined});
      } else {
        await addFlaw({flawId: traitId, dots, details: details.trim() || undefined});
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to add ${kind}.`);
    }
  };

  const label = kind === 'merit' ? 'Merit' : 'Flaw';

  const footer = (
      <div className={styles.footer}>
        {error && <span className={styles.footerError}>{error}</span>}
        <div className={styles.footerActions}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={saving || available.length === 0}>
            {saving ? 'Adding...' : `Add ${label}`}
          </Button>
        </div>
      </div>
  );

  return (
      <Modal
          isOpen={isOpen}
          onClose={onClose}
          title={`Add ${label}`}
          size="large"
          footer={footer}
      >
        {available.length === 0 ? (
            <p className={styles.empty}>No more {kind}s available in the catalog.</p>
        ) : (
            <VtmCatalogPickerLayout
                items={available.map(trait => ({
                  id: trait.id,
                  name: trait.name,
                  meta: `${trait.category} • ${trait.points} pt`,
                }))}
                selectedId={traitId}
                onSelect={handleTraitChange}
            >
              {selected ? (
                  <VtmDetailPanel
                      title={selected.name}
                      subtitle={selected.sourcebook}
                      badges={[selected.category, `${selected.points} pt`]}
                      description={selected.description}
                  >
                    <div className={styles.controls}>
                      <Select
                          label="Dots"
                          value={dots}
                          onChange={e => setDots(Number(e.target.value))}
                          options={DOT_OPTIONS}
                      />
                      <Input
                          label="Details"
                          value={details}
                          onChange={e => setDetails(e.target.value)}
                          placeholder="Optional notes (e.g. chosen specialty)"
                          fullWidth
                      />
                    </div>
                  </VtmDetailPanel>
              ) : (
                  <p className={styles.empty}>Select a {kind} to read its description.</p>
              )}
            </VtmCatalogPickerLayout>
        )}
      </Modal>
  );
}
