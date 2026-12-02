import {useEffect, useState} from 'react';
import {Button} from '@/components/common/Button';
import {ConfirmModal} from '@/components/common/Modal';
import {vtmAdminApi} from '@/services/api';
import {downloadBlob} from '@/utils/download';
import type {VtmBackupInfo} from '@/types';
import styles from './VtmAdmin.module.css';

interface BackupAction {
  title: string;
  message: string;
  run: () => Promise<void>;
}

export function VtmAdminBackupPanel() {
  const [backups, setBackups] = useState<VtmBackupInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [action, setAction] = useState<BackupAction | null>(null);

  const load = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      setBackups(await vtmAdminApi.listBackups());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load backups.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createDatabaseBackup = async (): Promise<void> => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const backup = await vtmAdminApi.backupDatabase();
      setNotice(`Database backup #${backup.id} created (${backup.rowCount} rows).`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create database backup.');
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (): Promise<void> => {
    if (!action) return;
    const current = action;
    setAction(null);
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await current.run();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backup operation failed.');
    } finally {
      setBusy(false);
    }
  };

  const restore = (backup: VtmBackupInfo): void => {
    const database = backup.backupType === 'DATABASE';
    setAction({
      title: `Restore backup #${backup.id}?`,
      message: database
          ? 'This replaces every current VtM table with the schema and rows stored in the backup. '
            + 'Foreign-key constraints and secondary indexes are not restored automatically.'
          : backup.backupType === 'TABLE'
              ? `This replaces the current ${backup.tableName} table with the backed-up columns, primary key and rows.`
              : `This inserts the backed-up row into ${backup.tableName}.`,
      run: async () => {
        await vtmAdminApi.restoreBackup(backup.id);
        setNotice(`Backup #${backup.id} restored.`);
      },
    });
  };

  const download = async (backup: VtmBackupInfo): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      downloadBlob(await vtmAdminApi.downloadBackup(backup.id), `${backup.name}.json`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download backup.');
    } finally {
      setBusy(false);
    }
  };

  const remove = (backup: VtmBackupInfo): void => {
    setAction({
      title: `Delete backup #${backup.id}?`,
      message: 'The backup record and its stored JSON payload will be removed.',
      run: async () => {
        await vtmAdminApi.deleteBackup(backup.id);
        setNotice(`Backup #${backup.id} deleted.`);
      },
    });
  };

  return (
      <div className={styles.panel}>
        {error && <p className={styles.error}>{error}</p>}
        {notice && <p className={styles.hint}>{notice}</p>}
        <div className={styles.contentCard}>
          <div className={styles.toolbar}>
            <Button onClick={() => void createDatabaseBackup()} disabled={busy}>
              {busy ? 'Working...' : 'Backup whole VtM database'}
            </Button>
            <Button variant="secondary" onClick={() => void load()} disabled={busy}>
              Refresh
            </Button>
          </div>
          <p className={styles.hint}>
            Table and row backups are created automatically before destructive operations.
            Backups are stored as JSON in <code>vtm_admin_backups</code> and can be downloaded
            for external storage.
          </p>

          {loading ? (
              <p className={styles.empty}>Loading backups...</p>
          ) : backups.length === 0 ? (
              <p className={styles.empty}>No backups yet.</p>
          ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Table</th>
                    <th>Rows</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                  </thead>
                  <tbody>
                  {backups.map(backup => (
                      <tr key={backup.id}>
                        <td>{backup.id}</td>
                        <td>{backup.name}</td>
                        <td><span className={styles.badge}>{backup.backupType}</span></td>
                        <td>{backup.tableName ?? '—'}</td>
                        <td>{backup.rowCount}</td>
                        <td>{backup.createdAt?.replace('T', ' ').slice(0, 19) ?? '—'}</td>
                        <td>
                          <div className={styles.actionsCell}>
                            <Button
                                size="small"
                                variant="secondary"
                                onClick={() => restore(backup)}
                                disabled={busy}
                            >
                              Restore
                            </Button>
                            <Button
                                size="small"
                                variant="ghost"
                                onClick={() => void download(backup)}
                                disabled={busy}
                            >
                              JSON
                            </Button>
                            <Button
                                size="small"
                                variant="ghost"
                                onClick={() => remove(backup)}
                                disabled={busy}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>
              </div>
          )}
        </div>

        <ConfirmModal
            isOpen={action !== null}
            onClose={() => setAction(null)}
            onConfirm={() => void runAction()}
            title={action?.title ?? ''}
            message={action?.message ?? ''}
            confirmText="Confirm"
            variant="danger"
        />
      </div>
  );
}
