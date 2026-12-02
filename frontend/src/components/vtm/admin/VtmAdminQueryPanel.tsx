import {useEffect, useState} from 'react';
import {Button} from '@/components/common/Button';
import {ConfirmModal, Modal} from '@/components/common/Modal';
import {Input} from '@/components/common/Input';
import {vtmAdminApi} from '@/services/api';
import {downloadBlob} from '@/utils/download';
import type {VtmQueryInfo, VtmQueryLab, VtmQueryResult} from '@/types';
import styles from './VtmAdmin.module.css';

interface VtmAdminQueryPanelProps {
  lab: VtmQueryLab;
}

interface QueryFormState {
  name: string;
  description: string;
  sql: string;
}

const emptyForm: QueryFormState = {name: '', description: '', sql: ''};

export function VtmAdminQueryPanel({lab}: VtmAdminQueryPanelProps) {
  const isCustom = lab === 'CUSTOM';

  const [queries, setQueries] = useState<VtmQueryInfo[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [result, setResult] = useState<VtmQueryResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<VtmQueryInfo | null>(null);
  const [form, setForm] = useState<QueryFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<VtmQueryInfo | null>(null);

  const query = queries.find(item => item.id === selectedId) ?? null;

  const loadQueries = async (selectId?: number): Promise<void> => {
    const data = await vtmAdminApi.listQueries(lab);
    setQueries(data);
    setSelectedId(previous => {
      if (selectId !== undefined && data.some(item => item.id === selectId)) {
        return selectId;
      }
      if (previous !== null && data.some(item => item.id === previous)) {
        return previous;
      }
      return data[0]?.id ?? null;
    });
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    setNotice(null);
    setResult(null);
    setSelectedId(null);
    vtmAdminApi.listQueries(lab)
        .then(data => {
          setQueries(data);
          setSelectedId(data[0]?.id ?? null);
        })
        .catch(err => setError(err instanceof Error ? err.message : 'Failed to load queries.'))
        .finally(() => setLoading(false));
  }, [lab]);

  const refresh = async (selectId?: number): Promise<void> => {
    setError(null);
    try {
      await loadQueries(selectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh queries.');
    }
  };

  const runQuery = async (): Promise<void> => {
    if (!query) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      setResult(await vtmAdminApi.runQuery(query.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run query.');
    } finally {
      setBusy(false);
    }
  };

  const exportQuery = async (): Promise<void> => {
    if (!query) return;
    setBusy(true);
    setError(null);
    try {
      const filename = query.name.replace(/[^a-zA-Z0-9._-]+/g, '_') + '.xlsx';
      downloadBlob(await vtmAdminApi.exportQuery(query.id), filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export query.');
    } finally {
      setBusy(false);
    }
  };

  const openCreate = (): void => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (target: VtmQueryInfo): void => {
    setEditing(target);
    setForm({
      name: target.name,
      description: target.description ?? '',
      sql: target.sql,
    });
    setFormOpen(true);
  };

  const submitForm = async (): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      const request = {
        name: form.name.trim(),
        lab,
        description: form.description.trim() || undefined,
        sql: form.sql,
      };
      const saved = editing
          ? await vtmAdminApi.updateQuery(editing.id, request)
          : await vtmAdminApi.createQuery(request);
      setFormOpen(false);
      setNotice(editing ? 'Query updated.' : 'Query saved.');
      await refresh(saved.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save query.');
    } finally {
      setBusy(false);
    }
  };

  const deleteQuery = async (): Promise<void> => {
    if (!deleteTarget) return;
    setBusy(true);
    setError(null);
    try {
      await vtmAdminApi.deleteQuery(deleteTarget.id);
      setDeleteTarget(null);
      setNotice('Query deleted.');
      if (selectedId === deleteTarget.id) {
        setResult(null);
        setSelectedId(null);
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete query.');
    } finally {
      setBusy(false);
    }
  };

  const selectQuery = (id: number): void => {
    setSelectedId(id);
    setResult(null);
    setError(null);
    setNotice(null);
  };

  const labLabel = lab === 'LAB5' ? 'Lab 5' : lab === 'LAB6' ? 'Lab 6' : 'Custom';

  return (
      <div className={styles.panel}>
        {error && <p className={styles.error}>{error}</p>}
        {notice && <p className={styles.hint}>{notice}</p>}
        <div className={styles.split}>
          <div className={styles.sideList}>
            {isCustom && (
                <div className={styles.toolbar}>
                  <Button size="small" onClick={openCreate} disabled={busy}>
                    + Save query
                  </Button>
                </div>
            )}
            {loading && <p className={styles.empty}>Loading queries...</p>}
            {!loading && queries.length === 0 && (
                <p className={styles.empty}>No saved queries for {labLabel}.</p>
            )}
            {queries.map(item => (
                <button
                    key={item.id}
                    type="button"
                    className={`${styles.sideItem} ${selectedId === item.id ? styles.sideItemActive : ''}`}
                    onClick={() => selectQuery(item.id)}
                >
                  <span className={styles.sideItemName}>{item.name}</span>
                  <span className={styles.sideItemMeta}>
                    <span className={`${styles.badge} ${styles.badgeLab}`}>{item.lab}</span>
                    {item.systemQuery ? ' seeded' : ' custom'}
                  </span>
                </button>
            ))}
          </div>

          <div className={styles.contentCard}>
            {!query ? (
                <p className={styles.empty}>Select a query from the list.</p>
            ) : (
                <>
                  <div className={styles.toolbar}>
                    <div>
                      <h2 className={styles.sideItemName}>{query.name}</h2>
                      <div className={styles.resultMeta}>
                        <span className={`${styles.badge} ${styles.badgeLab}`}>{query.lab}</span>
                        <span>{query.systemQuery ? 'Seeded query' : 'Custom saved query'}</span>
                      </div>
                    </div>
                    <div className={styles.toolbarSpacer}/>
                    <Button size="small" onClick={() => void runQuery()} disabled={busy}>
                      {busy ? 'Running...' : 'Run query'}
                    </Button>
                    <Button
                        size="small"
                        variant="secondary"
                        onClick={() => void exportQuery()}
                        disabled={busy}
                    >
                      Export XLSX
                    </Button>
                    {isCustom && !query.systemQuery && (
                        <>
                          <Button size="small" variant="secondary" onClick={() => openEdit(query)}>
                            Edit
                          </Button>
                          <Button
                              size="small"
                              variant="danger"
                              onClick={() => setDeleteTarget(query)}
                              disabled={busy}
                          >
                            Delete
                          </Button>
                        </>
                    )}
                  </div>

                  {query.description && <p className={styles.hint}>{query.description}</p>}

                  <div>
                    <div className={styles.toolbar}>
                      <strong>SQL</strong>
                      <span className={styles.hint}>Read-only stored query</span>
                    </div>
                    <pre className={styles.sql}>{query.sql}</pre>
                  </div>

                  {result && (
                      <>
                        <div className={styles.resultMeta}>
                          <span>{result.rowCount} row{result.rowCount === 1 ? '' : 's'}</span>
                          <span>{result.elapsedMs} ms</span>
                          {result.truncated && <span>Result truncated to 1000 rows</span>}
                        </div>
                        <div className={styles.tableWrap}>
                          <table className={styles.table}>
                            <thead>
                            <tr>
                              {result.columns.map(column => (
                                  <th key={column}>{column}</th>
                              ))}
                            </tr>
                            </thead>
                            <tbody>
                            {result.rows.length === 0 ? (
                                <tr>
                                  <td colSpan={Math.max(1, result.columns.length)} className={styles.empty}>
                                    Query returned no rows.
                                  </td>
                                </tr>
                            ) : result.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                  {row.map((value, columnIndex) => (
                                      <td key={columnIndex}>
                                        {value === null ? (
                                            <span className={styles.cellNull}>NULL</span>
                                        ) : value}
                                      </td>
                                  ))}
                                </tr>
                            ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                  )}
                </>
            )}
          </div>
        </div>

        <Modal
            isOpen={formOpen}
            onClose={() => setFormOpen(false)}
            title={editing ? 'Edit saved query' : 'Save a custom query'}
            size="large"
            footer={(
                <div className={styles.toolbar}>
                  <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
                  <Button
                      onClick={() => void submitForm()}
                      disabled={busy || !form.name.trim() || !form.sql.trim()}
                  >
                    {busy ? 'Saving...' : 'Save query'}
                  </Button>
                </div>
            )}
        >
          <div className={styles.formStack}>
            {error && <p className={styles.error}>{error}</p>}
            <p className={styles.hint}>
              Custom queries are stored in the database. Only read-only SELECT/WITH statements
              are accepted.
            </p>
            <Input
                label="Query name"
                value={form.name}
                onChange={event => setForm(prev => ({...prev, name: event.target.value}))}
                fullWidth
            />
            <Input
                label="Description"
                value={form.description}
                onChange={event => setForm(prev => ({...prev, description: event.target.value}))}
                fullWidth
            />
            <label className={styles.columnType}>SQL</label>
            <textarea
                className={styles.textarea}
                value={form.sql}
                onChange={event => setForm(prev => ({...prev, sql: event.target.value}))}
                placeholder="SELECT * FROM vtm_clans ORDER BY name"
            />
          </div>
        </Modal>

        <ConfirmModal
            isOpen={deleteTarget !== null}
            onClose={() => setDeleteTarget(null)}
            onConfirm={() => void deleteQuery()}
            title="Delete saved query?"
            message={`Delete "${deleteTarget?.name ?? ''}" from the saved query catalog?`}
            confirmText="Delete"
            variant="danger"
        />
      </div>
  );
}
