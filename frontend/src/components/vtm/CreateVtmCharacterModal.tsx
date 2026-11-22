import {useEffect, useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {Input, Select} from '@/components/common/Input';
import styles from './CreateVtmCharacterModal.module.css';

interface CreateVtmCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL = {
  name: '',
  concept: '',
  ambition: '',
  desire: '',
  generation: 13,
  humanity: 7,
  bloodPotency: 1,
};

export function CreateVtmCharacterModal({isOpen, onClose}: CreateVtmCharacterModalProps) {
  const {
    chronicles,
    clans,
    predatorTypes,
    saving,
    createCharacter,
    createChronicle,
  } = useVtm();

  const [chronicleId, setChronicleId] = useState<number | ''>('');
  const [clanId, setClanId] = useState<number | ''>('');
  const [predatorTypeId, setPredatorTypeId] = useState<number | ''>('');
  const [name, setName] = useState(INITIAL.name);
  const [concept, setConcept] = useState(INITIAL.concept);
  const [ambition, setAmbition] = useState(INITIAL.ambition);
  const [desire, setDesire] = useState(INITIAL.desire);
  const [generation, setGeneration] = useState(INITIAL.generation);
  const [humanity, setHumanity] = useState(INITIAL.humanity);
  const [bloodPotency, setBloodPotency] = useState(INITIAL.bloodPotency);

  const [newChronicleTitle, setNewChronicleTitle] = useState('');
  const [creatingChronicle, setCreatingChronicle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (chronicleId === '' && chronicles.length > 0) setChronicleId(chronicles[0].id);
    if (clanId === '' && clans.length > 0) setClanId(clans[0].id);
    if (predatorTypeId === '' && predatorTypes.length > 0) {
      setPredatorTypeId(predatorTypes[0].id);
    }
  }, [isOpen, chronicles, clans, predatorTypes, chronicleId, clanId, predatorTypeId]);

  const reset = () => {
    setChronicleId('');
    setClanId('');
    setPredatorTypeId('');
    setName(INITIAL.name);
    setConcept(INITIAL.concept);
    setAmbition(INITIAL.ambition);
    setDesire(INITIAL.desire);
    setGeneration(INITIAL.generation);
    setHumanity(INITIAL.humanity);
    setBloodPotency(INITIAL.bloodPotency);
    setNewChronicleTitle('');
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCreateChronicle = async () => {
    if (!newChronicleTitle.trim()) {
      setError('Enter a title for the new chronicle.');
      return;
    }
    setCreatingChronicle(true);
    setError(null);
    try {
      const created = await createChronicle({title: newChronicleTitle.trim()});
      setChronicleId(created.id);
      setNewChronicleTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create chronicle.');
    } finally {
      setCreatingChronicle(false);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    if (chronicleId === '' || clanId === '' || predatorTypeId === '' || !name.trim()) {
      setError('Chronicle, clan, predator type and name are required.');
      return;
    }
    try {
      await createCharacter(chronicleId, {
        clanId,
        predatorTypeId,
        name: name.trim(),
        concept: concept.trim() || undefined,
        ambition: ambition.trim() || undefined,
        desire: desire.trim() || undefined,
        generation,
        humanity,
        bloodPotency,
      });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create character.');
    }
  };

  const chronicleOptions = chronicles.map(chronicle => ({
    value: chronicle.id,
    label: chronicle.title,
  }));
  const clanOptions = clans.map(clan => ({value: clan.id, label: clan.name}));
  const predatorOptions = predatorTypes.map(type => ({value: type.id, label: type.name}));

  const footer = (
      <div className={styles.footer}>
        {error && <span className={styles.footerError}>{error}</span>}
        <div className={styles.footerActions}>
          <Button variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Creating...' : 'Create Vampire'}
          </Button>
        </div>
      </div>
  );

  return (
      <Modal
          isOpen={isOpen}
          onClose={handleClose}
          title="Create a Vampire"
          size="large"
          footer={footer}
      >
        <div className={styles.form}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Chronicle</h3>
            {chronicles.length > 0 ? (
                <Select
                    label="Chronicle"
                    value={chronicleId}
                    onChange={e => setChronicleId(Number(e.target.value))}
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
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Kindred</h3>
            <div className={styles.grid}>
              <Select
                  label="Clan"
                  value={clanId}
                  onChange={e => setClanId(Number(e.target.value))}
                  options={clanOptions}
                  placeholder="Select a clan"
              />
              <Select
                  label="Predator Type"
                  value={predatorTypeId}
                  onChange={e => setPredatorTypeId(Number(e.target.value))}
                  options={predatorOptions}
                  placeholder="Select a predator type"
              />
            </div>
            <Input
                label="Name"
                placeholder="Character name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                fullWidth
            />
            <div className={styles.grid}>
              <Input
                  label="Concept"
                  placeholder="Night-shift courier"
                  value={concept}
                  onChange={e => setConcept(e.target.value)}
              />
              <Input
                  label="Ambition"
                  placeholder="What do you want?"
                  value={ambition}
                  onChange={e => setAmbition(e.target.value)}
              />
              <Input
                  label="Desire"
                  placeholder="What do you hunger for?"
                  value={desire}
                  onChange={e => setDesire(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Traits</h3>
            <div className={styles.grid}>
              <Input
                  label="Generation"
                  type="number"
                  min={1}
                  max={16}
                  value={generation}
                  onChange={e => setGeneration(Number(e.target.value) || 0)}
              />
              <Input
                  label="Humanity"
                  type="number"
                  min={0}
                  max={10}
                  value={humanity}
                  onChange={e => setHumanity(Number(e.target.value) || 0)}
              />
              <Input
                  label="Blood Potency"
                  type="number"
                  min={0}
                  max={10}
                  value={bloodPotency}
                  onChange={e => setBloodPotency(Number(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>
      </Modal>
  );
}