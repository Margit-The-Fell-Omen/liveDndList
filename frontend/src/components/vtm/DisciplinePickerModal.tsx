import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {vtmApi} from '@/services/api';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {Select} from '@/components/common/Input';
import {MarkdownContent} from '@/components/common/MarkdownContent';
import type {VtmPower} from '@/types';
import {VtmCatalogPickerLayout} from './VtmCatalogPickerLayout';
import {VtmDetailPanel} from './VtmDetailPanel';
import {DOT_VALUES} from './vtmOptions';
import styles from './DisciplinePickerModal.module.css';

interface DisciplinePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DOT_OPTIONS = DOT_VALUES.map(value => ({value, label: String(value)}));

export function DisciplinePickerModal({isOpen, onClose}: DisciplinePickerModalProps) {
  const {currentCharacter, disciplines, saving, assignDiscipline} = useVtm();

  const learnedIds = new Set(
      (currentCharacter?.disciplines ?? []).map(discipline => discipline.disciplineId));
  const available = disciplines.filter(discipline => !learnedIds.has(discipline.id));

  const [disciplineId, setDisciplineId] = useState<number | ''>('');
  const [dots, setDots] = useState(1);
  const [powers, setPowers] = useState<VtmPower[]>([]);
  const [loadingPowers, setLoadingPowers] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDisciplineId(available[0]?.id ?? '');
    setDots(1);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || disciplineId === '') {
      setPowers([]);
      return;
    }
    let cancelled = false;
    setLoadingPowers(true);
    vtmApi.getPowers(disciplineId)
        .then(data => {
          if (!cancelled) setPowers(data);
        })
        .catch(() => {
          if (!cancelled) setPowers([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingPowers(false);
        });
    return () => {
      cancelled = true;
    };
  }, [isOpen, disciplineId]);

  const selected = disciplines.find(discipline => discipline.id === disciplineId);

  const handleSubmit = async () => {
    if (disciplineId === '') {
      setError('Select a discipline to learn.');
      return;
    }
    setError(null);
    try {
      await assignDiscipline({disciplineId, dots});
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to learn discipline.');
    }
  };

  const footer = (
      <div className={styles.footer}>
        {error && <span className={styles.footerError}>{error}</span>}
        <div className={styles.footerActions}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={saving || available.length === 0}>
            {saving ? 'Learning...' : 'Learn Discipline'}
          </Button>
        </div>
      </div>
  );

  return (
      <Modal
          isOpen={isOpen}
          onClose={onClose}
          title="Learn a Discipline"
          size="large"
          footer={footer}
      >
        {available.length === 0 ? (
            <p className={styles.empty}>
              Your character has already learned every discipline in the catalog.
            </p>
        ) : (
            <VtmCatalogPickerLayout
                items={available.map(discipline => ({
                  id: discipline.id,
                  name: discipline.name,
                  meta: discipline.disciplineType,
                }))}
                selectedId={disciplineId}
                onSelect={setDisciplineId}
            >
              {selected ? (
                  <VtmDetailPanel
                      title={selected.name}
                      subtitle={selected.sourcebook}
                      badges={[selected.disciplineType]}
                      description={selected.description}
                  >
                    <div className={styles.controls}>
                      <Select
                          label="Starting dots"
                          value={dots}
                          onChange={e => setDots(Number(e.target.value))}
                          options={DOT_OPTIONS}
                      />
                    </div>

                    <div className={styles.powerSection}>
                      <h4 className={styles.powerTitle}>Powers</h4>
                      {loadingPowers ? (
                          <p className={styles.empty}>Loading powers…</p>
                      ) : powers.length === 0 ? (
                          <p className={styles.empty}>No powers listed for this discipline.</p>
                      ) : (
                          <div className={styles.powerList}>
                            {powers.map(power => (
                                <div key={power.id} className={styles.powerItem}>
                                  <div className={styles.powerHead}>
                                    <span className={styles.powerName}>{power.name}</span>
                                    <span className={styles.powerLevel}>Level {power.level}</span>
                                  </div>
                                  {power.amalgam && (
                                      <span className={styles.powerMeta}>
                                        Amalgam: {power.amalgam}
                                      </span>
                                  )}
                                  {power.prerequisite && (
                                      <span className={styles.powerMeta}>
                                        Prerequisite: {power.prerequisite}
                                      </span>
                                  )}
                                  {power.description && (
                                      <MarkdownContent text={power.description}/>
                                  )}
                                </div>
                            ))}
                          </div>
                      )}
                    </div>
                  </VtmDetailPanel>
              ) : (
                  <p className={styles.empty}>Select a discipline to read its description.</p>
              )}
            </VtmCatalogPickerLayout>
        )}
      </Modal>
  );
}
