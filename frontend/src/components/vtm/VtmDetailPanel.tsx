import type {ReactNode} from 'react';
import {MarkdownContent} from '@/components/common/MarkdownContent';
import styles from './VtmDetailPanel.module.css';

export interface VtmDetailSection {
  title: string;
  body?: string | null;
}

interface VtmDetailPanelProps {
  title?: string;
  subtitle?: string | null;
  badges?: string[];
  description?: string | null;
  sections?: VtmDetailSection[];
  children?: ReactNode;
}

/**
 * Full-detail presentation used when a catalog entry is selected, mirroring the D&D
 * wizard's detail panel: renders the complete description as markdown plus extra
 * sections and optional controls.
 */
export function VtmDetailPanel({
  title,
  subtitle,
  badges,
  description,
  sections,
  children,
}: VtmDetailPanelProps) {
  const visibleSections = (sections ?? []).filter(
    section => !!section.body && section.body.trim().length > 0,
  );

  return (
    <div className={styles.panel}>
      {(title || subtitle) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        </div>
      )}

      {badges && badges.length > 0 && (
        <div className={styles.badges}>
          {badges.map(badge => (
            <span key={badge} className={styles.badge}>{badge}</span>
          ))}
        </div>
      )}

      {description && <MarkdownContent text={description}/>}

      {visibleSections.map(section => (
        <div key={section.title} className={styles.section}>
          <h4 className={styles.sectionTitle}>{section.title}</h4>
          {section.body && <MarkdownContent text={section.body}/>}
        </div>
      ))}

      {children && <div className={styles.controls}>{children}</div>}
    </div>
  );
}
