import {useEffect, useState} from 'react';
import {Button} from '@/components/common/Button';
import {ConfirmModal, Modal} from '@/components/common/Modal';
import {Input, Select} from '@/components/common/Input';
import {vtmAdminApi} from '@/services/api';
import {downloadBlob} from '@/utils/download';
import type {
  VtmColumnDefinition,
  VtmColumnInfo,
  VtmCreateTableRequest,
  VtmRowMutationRequest,
  VtmTableData,
  VtmTableSummary,
} from '@/types';
import styles from './VtmAdmin.module.css';

const CREATE_TYPES = [
  'BIGSERIAL', 'BIGINT', 'INTEGER', 'SMALLINT', 'TEXT', 'VARCHAR(255)',
  'BOOLEAN', 'DATE', 'TIMESTAMPTZ', 'NUMERIC(10,2)', 'JSONB',
];
const ALTER_TYPES = CREATE_TYPES.filter(type => type !== 'BIGSERIAL');
const TYPE_OPTIONS = CREATE_TYPES.map(type => ({value: type, label: type}));
const ALTER_TYPE_OPTIONS = ALTER_TYPES.map(type => ({value: type, label: type}));

interface ConfirmAction {
  title: string;
  message: string;
  run: () => Promise<void>;
}

const emptyValues = (columns: VtmColumnInfo[]): Record<string, string> =>
    Object.fromEntries(columns.map(column => [column.name, '']));

export function VtmAdminTablePanel() {
  const [tables, setTables] = useState<VtmTableSummary[]>([]);
  const [selected, setSelected] = useState('');
  const [table, setTable] = useState<VtmTableData | null>(null);
  const [page, setPage] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newColumns, setNewColumns] = useState<VtmColumnDefinition[]>([
    {name: 'id', type: 'BIGSERIAL', nullable: false, primaryKey: true},
  ]);

  const [columnModal, setColumnModal] = useState<
    { mode: 'add' | 'edit'; column?: VtmColumnInfo } | null
  >(null);
  const [columnName, setColumnName] = useState('');
  const [columnType, setColumnType] = useState('VARCHAR(255)');
  const [columnNullable, setColumnNullable] = useState(true);

  const [rowModal, setRowModal] = useState<
    { mode: 'add' | 'edit'; row?: Record<string, string | null> } | null
  >(null);
  const [rowValues, setRowValues] = useState<Record<string, string>>({});

  const refresh = async (): Promise<void> => {
    setError(null);
    try {
      const data = await vtmAdminApi.listTables();
      setTables(data);
      setSelected(prev => data.some(item => item.name === prev)
          ? prev
          : data[0]?.name ?? '');
      setReloadToken(token => token + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh tables.');
    }
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    vtmAdminApi.listTables()
        .then(data => {
          setTables(data);
          setSelected(data[0]?.name ?? '');
        })
        .catch(err => setError(err instanceof Error ? err.message : 'Failed to load tables.'))
        .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) {
      setTable(null);
      return;
    }
    setLoading(true);
    setError(null);
    vtmAdminApi.getTable(selected, page, 50)
        .then(setTable)
        .catch(err => setError(err instanceof Error ? err.message : 'Failed to load table.'))
        .finally(() => setLoading(false));
  }, [selected, page, reloadToken]);

  const execute = async (action: () => Promise<void>, success?: string): Promise<void> => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      if (success) setNotice(success);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  const askConfirm = (action: ConfirmAction): void => setConfirm(action);

  const confirmAction = async (): Promise<void> => {
    if (!confirm) return;
    const action = confirm;
    setConfirm(null);
    await execute(action.run);
  };

  const selectTable = (name: string): void => {
    setSelected(name);
    setPage(0);
    setNotice(null);
  };

  const openCreateTable = (): void => {
    setNewTableName('vtm_');
    setNewColumns([{name: 'id', type: 'BIGSERIAL', nullable: false, primaryKey: true}]);
    setCreateOpen(true);
  };

  const updateNewColumn = (
      index: number,
      patch: Partial<VtmColumnDefinition>,
  ): void => {
    setNewColumns(previous => previous.map((column, i) =>
        i === index ? {...column, ...patch} : column));
  };

  const submitCreateTable = async (): Promise<void> => {
    const request: VtmCreateTableRequest = {name: newTableName.trim(), columns: newColumns};
    setBusy(true);
    setError(null);
    try {
      const created = await vtmAdminApi.createTable(request);
      setCreateOpen(false);
      await refresh();
      setSelected(created.name);
      setPage(0);
      setNotice(`Created ${created.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create table.');
    } finally {
      setBusy(false);
    }
  };

  const openAddColumn = (): void => {
    setColumnName('');
    setColumnType('VARCHAR(255)');
    setColumnNullable(true);
    setColumnModal({mode: 'add'});
  };

  const openEditColumn = (column: VtmColumnInfo): void => {
    setColumnName(column.name);
    setColumnType(column.dataType);
    setColumnNullable(column.nullable);
    setColumnModal({mode: 'edit', column});
  };

  const submitColumn = async (): Promise<void> => {
    if (!selected || !columnModal) return;
    setBusy(true);
    setError(null);
    try {
      if (columnModal.mode === 'add') {
        await vtmAdminApi.addColumn(selected, {
          name: columnName.trim(),
          type: columnType,
          nullable: columnNullable,
        });
      } else if (columnModal.column) {
        const current = columnModal.column;
        await vtmAdminApi.editColumn(selected, current.name, {
          newName: columnName.trim() !== current.name ? columnName.trim() : undefined,
          newType: columnType !== current.dataType ? columnType : undefined,
        });
      }
      setColumnModal(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save column.');
    } finally {
      setBusy(false);
    }
  };

  const openAddRow = (): void => {
    if (!table) return;
    setRowValues(emptyValues(table.columns));
    setRowModal({mode: 'add'});
  };

  const openEditRow = (row: Record<string, string | null>): void => {
    if (!table) return;
    setRowValues(Object.fromEntries(
        table.columns.map(column => [column.name, row[column.name] ?? ''])));
    setRowModal({mode: 'edit', row});
  };

  const submitRow = async (): Promise<void> => {
    if (!table || !rowModal) return;
    const primaryKey: Record<string, string | null> = {};
    const values: Record<string, string | null> = {};

    if (rowModal.mode === 'edit') {
      for (const column of table.columns) {
        const raw = rowValues[column.name] ?? '';
        if (column.primaryKey) {
          primaryKey[column.name] = raw;
        } else {
          values[column.name] = raw === '' && rowModal.row?.[column.name] === null
              ? null
              : raw;
        }
      }
    } else {
      for (const column of table.columns) {
        const raw = rowValues[column.name] ?? '';
        if (raw !== '') {
          values[column.name] = raw;
        }
      }
    }

    const request: VtmRowMutationRequest = {
      values,
      primaryKey: rowModal.mode === 'edit' ? primaryKey : undefined,
    };
    setBusy(true);
    setError(null);
    try {
      if (rowModal.mode === 'edit') {
        await vtmAdminApi.updateRow(table.name, request);
      } else {
        await vtmAdminApi.insertRow(table.name, request);
      }
      setRowModal(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save row.');
    } finally {
      setBusy(false);
    }
  };

  const exportTable = async (): Promise<void> => {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      downloadBlob(await vtmAdminApi.exportTable(selected), `${selected}.xlsx`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export table.');
    } finally {
      setBusy(false);
    }
  };

  const totalPages = table ? Math.max(1, Math.ceil(table.totalRows / table.size)) : 1;

  return (
      <div className={styles.panel}>
        <div className={styles.split}>
          <div className={styles.sideList}>
            <div className={styles.toolbar}>
              <Button size="small" onClick={openCreateTable} disabled={busy}>
                + New table
              </Button>
            </div>
            {tables.length === 0 && !loading && (
                <p className={styles.empty}>No VtM tables found.</p>
            )}
            {tables.map(item => (
                <button
                    key={item.name}
                    type="button"
                    className={`${styles.sideItem} ${selected === item.name ? styles.sideItemActive : ''}`}
                    onClick={() => selectTable(item.name)}
                >
                  <span className={styles.sideItemName}>{item.name}</span>
                  <span className={styles.sideItemMeta}>{item.rowCount} rows</span>
                </button>
            ))}
          </div>

          <div className={styles.contentCard}>
            {error && <p className={styles.error}>{error}</p>}
            {notice && <p className={styles.hint}>{notice}</p>}
            {loading && !table ? (
                <p className={styles.empty}>Loading table...</p>
            ) : !table ? (
                <p className={styles.empty}>Select or create a VtM table.</p>
            ) : (
                <>
                  <div className={styles.toolbar}>
                    <strong>{table.name}</strong>
                    <span className={styles.hint}>{table.totalRows} rows</span>
                    <div className={styles.toolbarSpacer}/>
                    <Button size="small" variant="secondary" onClick={openAddRow} disabled={busy}>
                      + Row
                    </Button>
                    <Button size="small" variant="secondary" onClick={exportTable} disabled={busy}>
                      Export XLSX
                    </Button>
                    <Button
                        size="small"
                        variant="secondary"
                        onClick={() => void execute(async () => {
                          await vtmAdminApi.backupTable(table.name);
                        }, `Backup created for ${table.name}.`)}
                        disabled={busy}
                    >
                      Backup table
                    </Button>
                    <Button
                        size="small"
                        variant="danger"
                        onClick={() => askConfirm({
                          title: `Drop ${table.name}?`,
                          message:
                            'A table backup is created automatically before dropping. '
                            + 'Dependent foreign keys will be removed with CASCADE.',
                          run: async () => {
                            await vtmAdminApi.dropTable(table.name);
                            setSelected('');
                            setTable(null);
                          },
                        })}
                        disabled={busy}
                    >
                      Drop table
                    </Button>
                  </div>

                  <div>
                    <div className={styles.toolbar}>
                      <strong>Columns</strong>
                      <Button size="small" variant="secondary" onClick={openAddColumn} disabled={busy}>
                        + Column
                      </Button>
                    </div>
                    <div className={styles.columnList}>
                      {table.columns.map(column => (
                          <div key={column.name} className={styles.columnRow}>
                            <span className={styles.columnName}>{column.name}</span>
                            <span className={styles.columnType}>{column.dataType}</span>
                            <div className={styles.columnFlags}>
                              {column.primaryKey && <span className={`${styles.flag} ${styles.flagPk}`}>PK</span>}
                              {!column.nullable && <span className={styles.flag}>NOT NULL</span>}
                              <Button
                                  size="small"
                                  variant="ghost"
                                  onClick={() => openEditColumn(column)}
                                  disabled={busy}
                              >
                                Edit
                              </Button>
                              <Button
                                  size="small"
                                  variant="ghost"
                                  onClick={() => askConfirm({
                                    title: `Drop column ${column.name}?`,
                                    message:
                                      'This removes the column and its data. '
                                      + 'Dependent constraints may block the operation.',
                                    run: async () => {
                                      await vtmAdminApi.dropColumn(table.name, column.name);
                                    },
                                  })}
                                  disabled={busy}
                              >
                                Drop
                              </Button>
                            </div>
                          </div>
                      ))}
                    </div>
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                      <tr>
                        {table.columns.map(column => (
                            <th key={column.name}>{column.name}</th>
                        ))}
                        <th>Actions</th>
                      </tr>
                      </thead>
                      <tbody>
                      {table.rows.length === 0 ? (
                          <tr>
                            <td colSpan={table.columns.length + 1} className={styles.empty}>
                              No rows.
                            </td>
                          </tr>
                      ) : table.rows.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {table.columns.map(column => (
                                <td key={column.name}>
                                  {row[column.name] === null ? (
                                      <span className={styles.cellNull}>NULL</span>
                                  ) : (
                                      row[column.name]
                                  )}
                                </td>
                            ))}
                            <td>
                              <div className={styles.actionsCell}>
                                <Button size="small" variant="ghost" onClick={() => openEditRow(row)} disabled={busy || table.primaryKey.length === 0}>
                                  Edit
                                </Button>
                                <Button
                                    size="small"
                                    variant="ghost"
                                    onClick={() => {
                                      const primaryKey: Record<string, string | null> = {};
                                      for (const key of table.primaryKey) {
                                        primaryKey[key] = row[key] ?? '';
                                      }
                                      askConfirm({
                                        title: 'Delete row?',
                                        message: 'A row backup is created automatically before deletion.',
                                        run: async () => {
                                          await vtmAdminApi.deleteRow(table.name, {
                                            values: {},
                                            primaryKey,
                                          });
                                        },
                                      });
                                    }}
                                    disabled={busy || table.primaryKey.length === 0}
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

                  <div className={styles.pagination}>
                    <Button
                        size="small"
                        variant="secondary"
                        onClick={() => setPage(value => Math.max(0, value - 1))}
                        disabled={busy || page <= 0}
                    >
                      Previous
                    </Button>
                    <span>Page {page + 1} / {totalPages}</span>
                    <Button
                        size="small"
                        variant="secondary"
                        onClick={() => setPage(value => value + 1)}
                        disabled={busy || page + 1 >= totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </>
            )}
          </div>
        </div>

        <Modal
            isOpen={createOpen}
            onClose={() => setCreateOpen(false)}
            title="Create VtM table"
            size="large"
            footer={(
                <div className={styles.toolbar}>
                  <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
                  <Button onClick={() => void submitCreateTable()} disabled={busy}>
                    {busy ? 'Creating...' : 'Create table'}
                  </Button>
                </div>
            )}
        >
          <div className={styles.formStack}>
            {error && <p className={styles.error}>{error}</p>}
            <p className={styles.hint}>
              Table names must start with <code>vtm_</code>. At least one primary key column is
              recommended so rows can be edited and deleted.
            </p>
            <Input
                label="Table name"
                value={newTableName}
                onChange={event => setNewTableName(event.target.value)}
                placeholder="vtm_custom_table"
                fullWidth
            />
            <div className={styles.columnList}>
              {newColumns.map((column, index) => (
                  <div key={index} className={styles.formRow}>
                    <Input
                        label="Column"
                        value={column.name}
                        onChange={event => updateNewColumn(index, {name: event.target.value})}
                    />
                    <Select
                        label="Type"
                        value={column.type}
                        onChange={event => updateNewColumn(index, {type: event.target.value})}
                        options={TYPE_OPTIONS}
                    />
                    <label className={styles.checkboxRow}>
                      <input
                          type="checkbox"
                          checked={column.nullable}
                          onChange={event => updateNewColumn(index, {nullable: event.target.checked})}
                      />
                      Nullable
                    </label>
                    <label className={styles.checkboxRow}>
                      <input
                          type="checkbox"
                          checked={column.primaryKey}
                          onChange={event => updateNewColumn(index, {primaryKey: event.target.checked})}
                      />
                      PK
                    </label>
                    <Button
                        size="small"
                        variant="ghost"
                        onClick={() => setNewColumns(prev => prev.filter((_, i) => i !== index))}
                        disabled={newColumns.length === 1}
                    >
                      Remove
                    </Button>
                  </div>
              ))}
            </div>
            <Button
                variant="secondary"
                onClick={() => setNewColumns(prev => [
                  ...prev,
                  {name: '', type: 'TEXT', nullable: true, primaryKey: false},
                ])}
            >
              + Add column
            </Button>
          </div>
        </Modal>

        <Modal
            isOpen={columnModal !== null}
            onClose={() => setColumnModal(null)}
            title={columnModal?.mode === 'edit' ? 'Edit column' : 'Add column'}
            size="medium"
            footer={(
                <div className={styles.toolbar}>
                  <Button variant="secondary" onClick={() => setColumnModal(null)}>Cancel</Button>
                  <Button onClick={() => void submitColumn()} disabled={busy}>
                    {busy ? 'Saving...' : 'Save column'}
                  </Button>
                </div>
            )}
        >
          <div className={styles.formStack}>
            {error && <p className={styles.error}>{error}</p>}
            <Input
                label="Column name"
                value={columnName}
                onChange={event => setColumnName(event.target.value)}
                fullWidth
            />
            <Input
                label="Data type"
                value={columnType}
                onChange={event => setColumnType(event.target.value)}
                hint={columnModal?.mode === 'edit'
                    ? 'Change this value only when you intend to alter the column type.'
                    : 'Example: TEXT, INTEGER, VARCHAR(255), TIMESTAMPTZ.'}
                fullWidth
            />
            <label className={styles.checkboxRow}>
              <input
                  type="checkbox"
                  checked={columnNullable}
                  onChange={event => setColumnNullable(event.target.checked)}
              />
              Nullable
            </label>
            {columnModal?.mode === 'add' && (
                <Select
                    label="Suggested types"
                    value={columnType}
                    onChange={event => setColumnType(event.target.value)}
                    options={ALTER_TYPE_OPTIONS}
                />
            )}
          </div>
        </Modal>

        <Modal
            isOpen={rowModal !== null}
            onClose={() => setRowModal(null)}
            title={rowModal?.mode === 'edit' ? 'Edit row' : 'Add row'}
            size="large"
            footer={(
                <div className={styles.toolbar}>
                  <Button variant="secondary" onClick={() => setRowModal(null)}>Cancel</Button>
                  <Button onClick={() => void submitRow()} disabled={busy}>
                    {busy ? 'Saving...' : 'Save row'}
                  </Button>
                </div>
            )}
        >
          <div className={styles.formStack}>
            {error && <p className={styles.error}>{error}</p>}
            <p className={styles.hint}>
              Leave a field blank to use the database default. Primary key fields are read-only
              when editing an existing row.
            </p>
            <div className={styles.formGrid}>
              {table?.columns.map(column => (
                  <label key={column.name} className={styles.formStack}>
                    <span className={styles.columnType}>
                      {column.name} · {column.dataType}
                    </span>
                    <input
                        className={styles.cellInput}
                        value={rowValues[column.name] ?? ''}
                        disabled={rowModal?.mode === 'edit' && column.primaryKey}
                        onChange={event => setRowValues(previous => ({
                          ...previous,
                          [column.name]: event.target.value,
                        }))}
                    />
                  </label>
              ))}
            </div>
          </div>
        </Modal>

        <ConfirmModal
            isOpen={confirm !== null}
            onClose={() => setConfirm(null)}
            onConfirm={() => void confirmAction()}
            title={confirm?.title ?? ''}
            message={confirm?.message ?? ''}
            confirmText="Confirm"
            variant="danger"
        />
      </div>
  );
}
