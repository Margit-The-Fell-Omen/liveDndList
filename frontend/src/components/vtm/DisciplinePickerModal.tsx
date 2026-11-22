import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {Select} from '@/components/common/Input';
import styles from './DisciplinePickerModal.module.css';

interface DisciplinePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DOT_OPTIONS = [1, 2, 3, 4, 5].map(value => ({value, label: String(value)}));

export function DisciplinePickerModal({isOpen, onClose}: DisciplinePickerModalProps) {
  const {currentCharacter, disciplines, saving, assignDiscipline} = useVtm();

  const learnedIds = new Set(
      (currentCharacter?.disciplines ?? []).map(discipline => discipline.disciplineId));
  const available = disciplines.filter(discipline => !learnedIds.has(discipline.id));

  const [disciplineId, setDisciplineId] = useState<number | ''>('');
  const [dots, setDots] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDisciplineId(available[0]?.id ?? '');
    setDots(1);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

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
      <Modal isOpen={isOpen} onClose={onClose} title="Learn a Discipline" footer={footer}>
        {available.length === 0 ? (
            <p className={styles.empty}>
              Your character has already learned every discipline in the catalog.
            </p>
        ) : (
            <div className={styles.form}>
              <Select
                  label="Discipline"
                  value={disciplineId}
                  onChange={e => setDisciplineId(Number(e.target.value))}
                  options={available.map(discipline => ({
                    value: discipline.id,
                    label: `${discipline.name} (${discipline.disciplineType})`,
                  }))}
              />
              <Select
                  label="Starting dots"
                  value={dots}
                  onChange={e => setDots(Number(e.target.value))}
                  options={DOT_OPTIONS}
              />
            </div>
        )}
      </Modal>
  );
}