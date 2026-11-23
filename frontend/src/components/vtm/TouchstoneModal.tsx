import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {Input, TextArea} from '@/components/common/Input';
import styles from './TouchstoneModal.module.css';

interface TouchstoneModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TouchstoneModal({isOpen, onClose}: TouchstoneModalProps) {
  const {saving, addTouchstone} = useVtm();

  const [name, setName] = useState('');
  const [conviction, setConviction] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setConviction('');
    setDescription('');
    setError(null);
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Touchstone name is required.');
      return;
    }
    setError(null);
    try {
      await addTouchstone({
        name: name.trim(),
        conviction: conviction.trim() || undefined,
        description: description.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add touchstone.');
    }
  };

  const footer = (
      <div className={styles.footer}>
        {error && <span className={styles.footerError}>{error}</span>}
        <div className={styles.footerActions}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Adding...' : 'Add Touchstone'}
          </Button>
        </div>
      </div>
  );

  return (
      <Modal isOpen={isOpen} onClose={onClose} title="Add Touchstone" footer={footer}>
        <div className={styles.form}>
          <Input
              label="Name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Sarah, my sister"
              required
              fullWidth
          />
          <Input
              label="Conviction"
              value={conviction}
              onChange={e => setConviction(e.target.value)}
              placeholder="e.g. Family comes first"
              fullWidth
          />
          <TextArea
              label="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Relationship and details"
              rows={3}
              fullWidth
          />
        </div>
      </Modal>
  );
}
