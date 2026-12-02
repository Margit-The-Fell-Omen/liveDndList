import {useEffect, useState} from 'react';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {SelectionCard} from '@/components/character/wizard/SelectionCard';
import {CreateCharacterModal} from './CreateCharacterModal';
import {CreateVtmCharacterModal} from '@/components/vtm/CreateVtmCharacterModal';
import styles from './CreateCharacterLauncher.module.css';

type CreateTarget = 'DND14' | 'DND24' | 'VTM5';

interface CreateCharacterLauncherProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SystemOption {
  target: CreateTarget;
  title: string;
  subtitle: string;
  badges: string[];
  description: string;
}

const SYSTEMS: SystemOption[] = [
  {
    target: 'DND14',
    title: 'D&D 2014',
    subtitle: 'Legacy 5th Edition',
    badges: ['D&D'],
    description: 'The original 5th Edition rules, including Level Up: Advanced 5e and legacy expansions.',
  },
  {
    target: 'DND24',
    title: 'D&D 2024',
    subtitle: 'Revised core rules',
    badges: ['D&D'],
    description: 'The revised 2024 core rules with updated classes, backgrounds and species.',
  },
  {
    target: 'VTM5',
    title: 'Vampire: The Masquerade',
    subtitle: '5th Edition',
    badges: ['VTM5'],
    description: 'Kindred, clans, disciplines, hunger and the Masquerade.',
  },
];

export function CreateCharacterLauncher({isOpen, onClose}: CreateCharacterLauncherProps) {
  const [target, setTarget] = useState<CreateTarget | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setTarget(null);
    }
  }, [isOpen]);

  const closeAll = () => {
    setTarget(null);
    onClose();
  };

  if (target === 'VTM5') {
    return <CreateVtmCharacterModal isOpen={isOpen} onClose={closeAll}/>;
  }

  if (target) {
    return (
      <CreateCharacterModal
          isOpen={isOpen}
          initialSystem={target}
          onClose={closeAll}
      />
    );
  }

  const footer = (
      <div className={styles.footer}>
        <Button variant="secondary" onClick={closeAll}>Cancel</Button>
      </div>
  );

  return (
      <Modal
          isOpen={isOpen}
          onClose={closeAll}
          title="Create Character"
          size="large"
          footer={footer}
      >
        <div className={styles.launcher}>
          <p className={styles.hint}>
            Choose the game system for your new character. The creation steps and available
            rules depend on this choice.
          </p>
          <div className={styles.grid}>
            {SYSTEMS.map(system => (
                <SelectionCard
                    key={system.target}
                    title={system.title}
                    subtitle={system.subtitle}
                    badges={system.badges}
                    description={system.description}
                    isSelected={false}
                    onClick={() => setTarget(system.target)}
                />
            ))}
          </div>
        </div>
      </Modal>
  );
}
