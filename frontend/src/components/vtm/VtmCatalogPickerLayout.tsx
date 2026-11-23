import type {ReactNode} from 'react';
import styles from './VtmCatalogPickerLayout.module.css';

export interface VtmPickerItem {
  id: number;
  name: string;
  meta?: string;
}

interface VtmCatalogPickerLayoutProps {
  items: VtmPickerItem[];
  selectedId: number | '';
  onSelect: (id: number) => void;
  children: ReactNode;
}

/**
 * Two-pane catalog picker: a scrollable list of entries on the left and the full
 * detail of the selected entry on the right.
 */
export function VtmCatalogPickerLayout({
  items,
  selectedId,
  onSelect,
  children,
}: VtmCatalogPickerLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.catalog} role="listbox" aria-label="Catalog entries">
        {items.map(item => (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={item.id === selectedId}
            className={styles.item}
            data-selected={item.id === selectedId}
            onClick={() => onSelect(item.id)}
          >
            <span className={styles.itemName}>{item.name}</span>
            {item.meta && <span className={styles.itemMeta}>{item.meta}</span>}
          </button>
        ))}
      </div>
      <div className={styles.detail}>{children}</div>
    </div>
  );
}
