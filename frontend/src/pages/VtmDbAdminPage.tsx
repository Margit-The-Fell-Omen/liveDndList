import {useState} from 'react';
import {Link} from 'react-router-dom';
import {VtmAdminTablePanel} from '@/components/vtm/admin/VtmAdminTablePanel';
import {VtmAdminQueryPanel} from '@/components/vtm/admin/VtmAdminQueryPanel';
import {VtmAdminBackupPanel} from '@/components/vtm/admin/VtmAdminBackupPanel';
import styles from '@/components/vtm/admin/VtmAdmin.module.css';

type AdminTab = 'tables' | 'lab5' | 'lab6' | 'custom' | 'backups';

const TABS: { key: AdminTab; label: string }[] = [
  {key: 'tables', label: 'Tables'},
  {key: 'lab5', label: 'Lab 5 — Simple SELECT'},
  {key: 'lab6', label: 'Lab 6 — Aggregates & sets'},
  {key: 'custom', label: 'Custom queries'},
  {key: 'backups', label: 'Backups'},
];

export function VtmDbAdminPage() {
  const [tab, setTab] = useState<AdminTab>('tables');

  return (
      <div className={styles.page}>
        <div className={styles.heading}>
          <h1 className={styles.title}>VTM Database Utility</h1>
          <p className={styles.subtitle}>
            Temporary lab 7-8 administration tool for the Vampire: The Masquerade tables.
          </p>
        </div>

        <div className={styles.warning}>
          This utility can change or delete VtM tables and rows. Table and row backups are
          created automatically before destructive operations; whole-database backups are
          available in the Backups tab. Lab 5 and Lab 6 queries are stored in the database and
          are shown read-only — the utility does not provide a free-form SQL box for those labs.
        </div>

        <div className={styles.tabs}>
          {TABS.map(item => (
              <button
                  key={item.key}
                  type="button"
                  className={`${styles.tab} ${tab === item.key ? styles.tabActive : ''}`}
                  onClick={() => setTab(item.key)}
              >
                {item.label}
              </button>
          ))}
          <Link to="/" className={`${styles.tab} ${styles.toolbarSpacer}`}>
            Back to sheet
          </Link>
        </div>

        {tab === 'tables' && <VtmAdminTablePanel/>}
        {tab === 'lab5' && <VtmAdminQueryPanel lab="LAB5"/>}
        {tab === 'lab6' && <VtmAdminQueryPanel lab="LAB6"/>}
        {tab === 'custom' && <VtmAdminQueryPanel lab="CUSTOM"/>}
        {tab === 'backups' && <VtmAdminBackupPanel/>}
      </div>
  );
}
