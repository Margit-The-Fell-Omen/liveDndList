import {useState} from 'react';
import {useVtm} from '@/context/VtmContext';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {WizardProgress} from '@/components/character/wizard/WizardProgress';
import type {VtmCharacterRequest} from '@/types';
import {createInitialVtmDraft, type VtmDraft} from './vtmDraft';
import {VtmStepIdentity} from './wizard/VtmStepIdentity';
import {VtmStepClanBlood} from './wizard/VtmStepClanBlood';
import {VtmStepTraits} from './wizard/VtmStepTraits';
import styles from './CreateVtmCharacterModal.module.css';

interface CreateVtmCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = ['Bio & Stats', 'Clan & Blood', 'Traits & Touchstones'];

export function CreateVtmCharacterModal({isOpen, onClose}: CreateVtmCharacterModalProps) {
  const {saving, createCharacter} = useVtm();

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<VtmDraft>(createInitialVtmDraft);
  const [error, setError] = useState<string | null>(null);

  const patch = (partial: Partial<VtmDraft>) => {
    setDraft(previous => ({...previous, ...partial}));
  };

  const reset = () => {
    setStep(0);
    setDraft(createInitialVtmDraft());
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const canAdvance = (): boolean => {
    if (step === 0) {
      return draft.chronicleId !== '' && draft.name.trim().length > 0;
    }
    if (step === 1) {
      return draft.clanId !== '' && draft.predatorTypeId !== '';
    }
    return true;
  };

  const handleSubmit = async () => {
    setError(null);

    if (draft.chronicleId === '' || draft.clanId === '' || draft.predatorTypeId === '') {
      setError('Chronicle, clan and predator type are required.');
      return;
    }

    const payload: VtmCharacterRequest = {
      clanId: draft.clanId,
      predatorTypeId: draft.predatorTypeId,
      name: draft.name.trim(),
      concept: draft.concept.trim() || undefined,
      ambition: draft.ambition.trim() || undefined,
      desire: draft.desire.trim() || undefined,
      sire: draft.sire.trim() || undefined,
      generation: draft.generation,
      humanity: draft.humanity,
      bloodPotency: draft.bloodPotency,
      hunger: draft.hunger,
      experience: draft.experience,
      health: draft.health,
      willpower: draft.willpower,
      attributes: draft.attributes,
      skills: draft.skills,
      bloodSurge: draft.bloodSurge || undefined,
      bloodSeverity: draft.bloodSeverity || undefined,
      feedingPenalty: draft.feedingPenalty || undefined,
      powerBonus: draft.powerBonus || undefined,
      mendAmount: draft.mendAmount || undefined,
      rouseReroll: draft.rouseReroll || undefined,
      merits: draft.merits,
      flaws: draft.flaws,
      touchstones: draft.touchstones,
    };

    try {
      await createCharacter(draft.chronicleId, payload);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create character.');
    }
  };

  const footer = (
    <div className={styles.footer}>
      {error && <span className={styles.footerError}>{error}</span>}
      <div className={styles.footerActions}>
        <Button
          variant="secondary"
          onClick={step === 0 ? handleClose : () => setStep(current => current - 1)}
        >
          {step === 0 ? 'Cancel' : 'Back'}
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep(current => current + 1)} disabled={!canAdvance()}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={saving || !canAdvance()}>
            {saving ? 'Creating...' : 'Create Vampire'}
          </Button>
        )}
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
      <WizardProgress steps={STEPS} currentStep={step}/>

      <div className={styles.stepBody}>
        {step === 0 && <VtmStepIdentity draft={draft} onChange={patch}/>}
        {step === 1 && <VtmStepClanBlood draft={draft} onChange={patch}/>}
        {step === 2 && <VtmStepTraits draft={draft} onChange={patch}/>}
      </div>
    </Modal>
  );
}
