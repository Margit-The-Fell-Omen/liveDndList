import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {Input, TextArea} from '@/components/common/Input';
import styles from './MortalMaskModal.module.css';

interface MortalMaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MortalMaskModal({isOpen, onClose}: MortalMaskModalProps) {
  const {currentCharacter, saving, saveMask, deleteMask} = useVtm();

  const [mortalName, setMortalName] = useState('');
  const [occupation, setOccupation] = useState('');
  const [coverStory, setCoverStory] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const mask = currentCharacter?.mask;
    setMortalName(mask?.mortalName ?? '');
    setOccupation(mask?.occupation ?? '');
    setCoverStory(mask?.coverStory ?? '');
    setDescription(mask?.description ?? '');
    setError(null);
  }, [isOpen, currentCharacter?.id, currentCharacter?.mask?.id]);

  const handleSubmit = async () => {
    if (!mortalName.trim()) {
      setError('Mortal name is required.');
      return;
    }
    setError(null);
    try {
      await saveMask({
        mortalName: mortalName.trim(),
        occupation: occupation.trim() || undefined,
        coverStory: coverStory.trim() || undefined,
        description: description.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save mask.');
    }
  };

  const handleDelete = async () => {
    setError(null);
    try {
      await deleteMask();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove mask.');
    }
  };

  const hasMask = Boolean(currentCharacter?.mask);

  const footer = (
      <div className={styles.footer}>
        {error && <span className={styles.footerError}>{error}</span>}
        <div className={styles.footerActions}>
          {hasMask && (
              <Button variant="danger" onClick={handleDelete} disabled={saving}>
                Remove Mask
              </Button>
          )}
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Mask'}
          </Button>
        </div>
      </div>
  );

  return (
      <Modal isOpen={isOpen} onClose={onClose} title="Mortal Mask" footer={footer}>
        <div className={styles.form}>
          <Input
              label="Mortal Name"
              value={mortalName}
              onChange={e => setMortalName(e.target.value)}
              placeholder="e.g. John Doe"
              required
              fullWidth
          />
          <Input
              label="Occupation"
              value={occupation}
              onChange={e => setOccupation(e.target.value)}
              placeholder="e.g. Night-shift cab driver"
              fullWidth
          />
          <TextArea
              label="Cover Story"
              value={coverStory}
              onChange={e => setCoverStory(e.target.value)}
              placeholder="How does the mask explain the vampire's absences?"
              rows={3}
              fullWidth
          />
          <TextArea
              label="Notes"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Additional details about the mortal identity"
              rows={3}
              fullWidth
          />
        </div>
      </Modal>
  );
}