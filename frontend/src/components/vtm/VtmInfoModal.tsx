import type {ReactNode} from 'react';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {VtmDetailPanel, type VtmDetailSection} from './VtmDetailPanel';

interface VtmInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string | null;
  badges?: string[];
  description?: string | null;
  sections?: VtmDetailSection[];
  children?: ReactNode;
}

/** Popup showing the complete description of a clan, predator type, merit, flaw or touchstone. */
export function VtmInfoModal({
  isOpen,
  onClose,
  title,
  subtitle,
  badges,
  description,
  sections,
  children,
}: VtmInfoModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="medium"
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
    >
      <VtmDetailPanel
        subtitle={subtitle}
        badges={badges}
        description={description}
        sections={sections}
      >
        {children}
      </VtmDetailPanel>
    </Modal>
  );
}
