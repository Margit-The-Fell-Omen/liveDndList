package dev.ushki.livedndlist.service.vtm.admin;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.dto.vtm.admin.VtmAddColumnRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmBackupInfo;
import dev.ushki.livedndlist.dto.vtm.admin.VtmColumnDefinition;
import dev.ushki.livedndlist.dto.vtm.admin.VtmColumnInfo;
import dev.ushki.livedndlist.dto.vtm.admin.VtmColumnSnapshot;
import dev.ushki.livedndlist.dto.vtm.admin.VtmCreateTableRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmDatabaseSnapshot;
import dev.ushki.livedndlist.dto.vtm.admin.VtmEditColumnRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmRowMutationRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmRowSnapshot;
import dev.ushki.livedndlist.dto.vtm.admin.VtmTableData;
import dev.ushki.livedndlist.dto.vtm.admin.VtmTableSnapshot;
import dev.ushki.livedndlist.dto.vtm.admin.VtmTableSummary;
import dev.ushki.livedndlist.exceptions.BadRequestException;
import dev.ushki.livedndlist.exceptions.ResourceNotFoundException;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Temporary database administration service for the VtM module.
 *
 * <p>Every operation is restricted to public tables whose name starts with {@code vtm_} and
 * does not start with {@code vtm_admin_}. Identifiers are validated and quoted before being
 * sent to PostgreSQL, so the service never concatenates arbitrary user SQL into DDL.</p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VtmAdminDatabaseService {

  private static final String CACHE_NAMESPACE = "VtmCatalog";
  private static final String TABLE_PREFIX = "vtm_";
  private static final String ADMIN_TABLE_PREFIX = "vtm_admin_";
  private static final Pattern IDENTIFIER = Pattern.compile("^[a-z][a-z0-9_]{0,62}$");
  private static final Pattern RESTORE_TYPE = Pattern.compile(
      "^(BIGSERIAL|SERIAL|BIGINT|INTEGER|SMALLINT|TEXT|VARCHAR\\(\\d{1,4}\\)|BOOLEAN|"
          + "DATE|TIMESTAMP|TIMESTAMPTZ|NUMERIC(\\(\\d{1,2},\\d{1,2}\\))?|JSONB|UUID|"
          + "DOUBLE PRECISION|REAL|[a-z][a-z0-9_]{0,62})$");
  private static final Set<String> CREATE_TYPES = Set.of(
      "BIGSERIAL", "BIGINT", "INTEGER", "SMALLINT", "TEXT", "VARCHAR(255)",
      "BOOLEAN", "DATE", "TIMESTAMPTZ", "NUMERIC(10,2)", "JSONB");
  private static final Set<String> ALTER_TYPES = Set.of(
      "BIGINT", "INTEGER", "SMALLINT", "TEXT", "VARCHAR(255)",
      "BOOLEAN", "DATE", "TIMESTAMPTZ", "NUMERIC(10,2)", "JSONB");
  private static final DateTimeFormatter TIMESTAMP_FORMAT =
      DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss");

  private final JdbcTemplate jdbcTemplate;
  private final ObjectMapper objectMapper;
  private final CacheManager cacheManager;

  // ── Table browser ─────────────────────────────────────────────

  @Transactional(readOnly = true)
  public List<VtmTableSummary> listTables() {
    List<VtmTableSummary> result = new ArrayList<>();
    for (String table : managedTableNames()) {
      Long count = VtmAdminSql.retryOnStalePlan(() -> jdbcTemplate.queryForObject(
          "SELECT COUNT(*) FROM " + quote(table), Long.class));
      result.add(new VtmTableSummary(table, count == null ? 0 : count));
    }
    return result;
  }

  @Transactional(readOnly = true)
  public VtmTableData getTable(String rawTable, int page, int size) {
    String table = requireManagedTable(rawTable);
    int safePage = Math.max(0, page);
    int safeSize = Math.min(Math.max(1, size), 200);
    List<ColumnMeta> columns = columnMetas(table);
    List<String> primaryKey = primaryKeyColumns(table);
    Set<String> primaryKeySet = Set.copyOf(primaryKey);
    long total = countRows(table);

    String orderBy = primaryKey.isEmpty()
        ? ""
        : " ORDER BY " + primaryKey.stream().map(this::quote).collect(Collectors.joining(", "));
    String sql = "SELECT * FROM " + quote(table) + orderBy + " LIMIT ? OFFSET ?";
    List<Map<String, Object>> rows = VtmAdminSql.retryOnStalePlan(() -> jdbcTemplate.query(
        sql,
        ps -> {
          ps.setInt(1, safeSize);
          ps.setInt(2, safePage * safeSize);
        },
        (rs, rowNum) -> readRow(rs)));

    List<VtmColumnInfo> columnInfo = columns.stream()
        .map(column -> toColumnInfo(column, primaryKeySet))
        .toList();
    return new VtmTableData(table, columnInfo, primaryKey, rows, total, safePage, safeSize);
  }

  @Transactional(readOnly = true)
  public TableExportData getTableForExport(String rawTable) {
    String table = requireManagedTable(rawTable);
    List<String> columns = columnMetas(table).stream().map(ColumnMeta::name).toList();
    List<Map<String, Object>> rows = VtmAdminSql.retryOnStalePlan(() -> jdbcTemplate.query(
        "SELECT * FROM " + quote(table),
        (rs, rowNum) -> readRow(rs)));
    return new TableExportData(table, columns, rows);
  }

  // ── DDL ───────────────────────────────────────────────────────

  @Transactional
  public VtmTableSummary createTable(VtmCreateTableRequest request) {
    if (request == null || request.name() == null || request.name().isBlank()) {
      throw new BadRequestException("Table name is required");
    }
    String table = request.name().trim().toLowerCase(Locale.ROOT);
    validateNewTableName(table);
    if (managedTableNames().contains(table)) {
      throw new BadRequestException("Table already exists: " + table);
    }
    if (request.columns() == null || request.columns().isEmpty()) {
      throw new BadRequestException("A table needs at least one column");
    }

    Set<String> seen = new LinkedHashSet<>();
    List<String> primaryKey = new ArrayList<>();
    List<String> definitions = new ArrayList<>();

    for (VtmColumnDefinition column : request.columns()) {
      String name = validateColumnName(column.name());
      if (!seen.add(name)) {
        throw new BadRequestException("Duplicate column: " + name);
      }
      String type = normalizeCreateType(column.type());
      boolean notNull = !column.nullable() || column.primaryKey();
      definitions.add(quote(name) + " " + type + (notNull ? " NOT NULL" : ""));
      if (column.primaryKey()) {
        primaryKey.add(name);
      }
    }
    if (!primaryKey.isEmpty()) {
      definitions.add("PRIMARY KEY ("
          + primaryKey.stream().map(this::quote).collect(Collectors.joining(", ")) + ")");
    }

    jdbcTemplate.execute("CREATE TABLE " + quote(table) + " ("
        + String.join(", ", definitions) + ")");
    invalidateCatalogCache();
    log.info("VTM admin created table {}", table);
    return new VtmTableSummary(table, 0);
  }

  @Transactional
  public VtmBackupInfo dropTable(String rawTable) {
    String table = requireManagedTable(rawTable);
    VtmTableSnapshot snapshot = snapshotTable(table);
    VtmBackupInfo backup = saveBackup(
        "auto-drop-" + table + "-" + LocalDateTime.now().format(TIMESTAMP_FORMAT),
        "TABLE", table, snapshot, snapshot.rows().size());

    jdbcTemplate.execute("DROP TABLE " + quote(table) + " CASCADE");
    invalidateCatalogCache();
    log.info("VTM admin dropped table {} (backup {})", table, backup.id());
    return backup;
  }

  @Transactional
  public void addColumn(String rawTable, VtmAddColumnRequest request) {
    String table = requireManagedTable(rawTable);
    if (request == null || request.name() == null || request.name().isBlank()) {
      throw new BadRequestException("Column name is required");
    }
    String column = validateColumnName(request.name());
    ensureColumnMissing(table, column);
    String type = normalizeAlterType(request.type());
    jdbcTemplate.execute("ALTER TABLE " + quote(table) + " ADD COLUMN " + quote(column)
        + " " + type + (request.nullable() ? "" : " NOT NULL"));
    invalidateCatalogCache();
    log.info("VTM admin added column {}.{} ({})", table, column, type);
  }

  @Transactional
  public void editColumn(String rawTable, String rawColumn, VtmEditColumnRequest request) {
    String table = requireManagedTable(rawTable);
    String column = validateColumnName(rawColumn);
    ColumnMeta current = findColumn(table, column);
    String workingName = current.name();

    if (request != null && request.newName() != null && !request.newName().isBlank()
        && !request.newName().trim().equalsIgnoreCase(current.name())) {
      String newName = validateColumnName(request.newName());
      ensureColumnMissing(table, newName);
      jdbcTemplate.execute("ALTER TABLE " + quote(table) + " RENAME COLUMN "
          + quote(workingName) + " TO " + quote(newName));
      workingName = newName;
    }

    if (request != null && request.newType() != null && !request.newType().isBlank()) {
      String type = normalizeAlterType(request.newType());
      jdbcTemplate.execute("ALTER TABLE " + quote(table) + " ALTER COLUMN "
          + quote(workingName) + " TYPE " + type + " USING "
          + quote(workingName) + "::" + type);
    }

    invalidateCatalogCache();
    log.info("VTM admin edited column {}.{}", table, workingName);
  }

  @Transactional
  public void dropColumn(String rawTable, String rawColumn) {
    String table = requireManagedTable(rawTable);
    String column = validateColumnName(rawColumn);
    findColumn(table, column);
    jdbcTemplate.execute("ALTER TABLE " + quote(table) + " DROP COLUMN " + quote(column));
    invalidateCatalogCache();
    log.info("VTM admin dropped column {}.{}", table, column);
  }

  // ── Row CRUD ──────────────────────────────────────────────────

  @Transactional
  public void insertRow(String rawTable, VtmRowMutationRequest request) {
    String table = requireManagedTable(rawTable);
    Map<String, ColumnMeta> columns = columnMap(table);
    Map<String, Object> values = request == null ? null : request.values();
    List<String> names = new ArrayList<>();
    List<String> placeholders = new ArrayList<>();
    List<Object> args = new ArrayList<>();

    if (values != null) {
      for (Map.Entry<String, Object> entry : values.entrySet()) {
        ColumnMeta meta = columns.get(entry.getKey());
        if (meta == null) {
          throw new BadRequestException("Unknown column: " + entry.getKey());
        }
        names.add(meta.name());
        placeholders.add("?" + parameterCast(meta));
        args.add(normalizeInput(entry.getValue()));
      }
    }

    String sql;
    if (names.isEmpty()) {
      sql = "INSERT INTO " + quote(table) + " DEFAULT VALUES";
    } else {
      sql = "INSERT INTO " + quote(table) + " ("
          + names.stream().map(this::quote).collect(Collectors.joining(", "))
          + ") VALUES (" + String.join(", ", placeholders) + ")";
    }
    jdbcTemplate.update(sql, args.toArray());
    invalidateCatalogCache();
  }

  @Transactional
  public void updateRow(String rawTable, VtmRowMutationRequest request) {
    String table = requireManagedTable(rawTable);
    Map<String, ColumnMeta> columns = columnMap(table);
    List<String> primaryKey = primaryKeyColumns(table);
    if (primaryKey.isEmpty()) {
      throw new BadRequestException("This table has no primary key");
    }
    Map<String, Object> keyValues = requirePrimaryKey(request, primaryKey);
    Map<String, Object> values = request == null ? null : request.values();
    if (values == null || values.isEmpty()) {
      throw new BadRequestException("No values to update");
    }

    List<String> setClauses = new ArrayList<>();
    List<Object> args = new ArrayList<>();
    for (Map.Entry<String, Object> entry : values.entrySet()) {
      if (primaryKey.contains(entry.getKey())) {
        continue;
      }
      ColumnMeta meta = columns.get(entry.getKey());
      if (meta == null) {
        throw new BadRequestException("Unknown column: " + entry.getKey());
      }
      setClauses.add(quote(meta.name()) + " = ?" + parameterCast(meta));
      args.add(normalizeInput(entry.getValue()));
    }
    if (setClauses.isEmpty()) {
      throw new BadRequestException("No non-key values to update");
    }
    for (String key : primaryKey) {
      args.add(normalizeInput(keyValues.get(key)));
    }

    String sql = "UPDATE " + quote(table) + " SET " + String.join(", ", setClauses)
        + " WHERE " + primaryKey.stream()
        .map(key -> quote(key) + " = ?" + parameterCast(columns.get(key)))
        .collect(Collectors.joining(" AND "));
    jdbcTemplate.update(sql, args.toArray());
    invalidateCatalogCache();
  }

  @Transactional
  public void deleteRow(String rawTable, VtmRowMutationRequest request) {
    String table = requireManagedTable(rawTable);
    Map<String, ColumnMeta> columns = columnMap(table);
    List<String> primaryKey = primaryKeyColumns(table);
    if (primaryKey.isEmpty()) {
      throw new BadRequestException("This table has no primary key");
    }
    Map<String, Object> keyValues = requirePrimaryKey(request, primaryKey);
    Map<String, Object> existing = findRowByPrimaryKey(table, primaryKey, keyValues);
    if (existing == null) {
      throw new ResourceNotFoundException("Row", "primary key", keyValues.toString());
    }

    saveBackup("auto-row-" + table + "-" + LocalDateTime.now().format(TIMESTAMP_FORMAT),
        "ROW", table, new VtmRowSnapshot(table, existing), 1);

    String sql = "DELETE FROM " + quote(table) + " WHERE "
        + primaryKey.stream()
        .map(key -> quote(key) + " = ?" + parameterCast(columns.get(key)))
        .collect(Collectors.joining(" AND "));
    jdbcTemplate.update(sql, keyValues.values().stream()
        .map(this::normalizeInput).toArray());
    invalidateCatalogCache();
  }

  // ── Backups ───────────────────────────────────────────────────

  @Transactional
  public VtmBackupInfo backupTable(String rawTable) {
    String table = requireManagedTable(rawTable);
    VtmTableSnapshot snapshot = snapshotTable(table);
    VtmBackupInfo info = saveBackup(
        table + "-" + LocalDateTime.now().format(TIMESTAMP_FORMAT),
        "TABLE", table, snapshot, snapshot.rows().size());
    log.info("VTM admin backed up table {} as backup {}", table, info.id());
    return info;
  }

  @Transactional
  public VtmBackupInfo backupDatabase() {
    List<VtmTableSnapshot> tables = new ArrayList<>();
    for (String table : managedTableNames()) {
      tables.add(snapshotTable(table));
    }
    VtmDatabaseSnapshot snapshot = new VtmDatabaseSnapshot(
        tables, LocalDateTime.now().toString());
    long rowCount = tables.stream().mapToLong(table -> table.rows().size()).sum();
    VtmBackupInfo info = saveBackup(
        "database-" + LocalDateTime.now().format(TIMESTAMP_FORMAT),
        "DATABASE", null, snapshot, rowCount);
    log.info("VTM admin backed up database ({} tables) as backup {}", tables.size(), info.id());
    return info;
  }

  @Transactional(readOnly = true)
  public List<VtmBackupInfo> listBackups() {
    return jdbcTemplate.query("""
        SELECT id, name, backup_type, table_name, payload::text AS payload, created_at
        FROM vtm_admin_backups
        ORDER BY created_at DESC, id DESC
        """, (rs, rowNum) -> {
      String type = rs.getString("backup_type");
      String payload = rs.getString("payload");
      return new VtmBackupInfo(
          rs.getLong("id"),
          rs.getString("name"),
          type,
          rs.getString("table_name"),
          payloadRowCount(type, payload),
          timestampString(rs.getTimestamp("created_at")));
    });
  }

  @Transactional
  public void restoreBackup(Long id) {
    BackupRow backup = loadBackup(id);
    switch (backup.type()) {
      case "TABLE" -> restoreTableSnapshot(read(backup.payload(), VtmTableSnapshot.class));
      case "ROW" -> restoreRowSnapshot(read(backup.payload(), VtmRowSnapshot.class));
      case "DATABASE" -> restoreDatabaseSnapshot(
          read(backup.payload(), VtmDatabaseSnapshot.class));
      default -> throw new BadRequestException("Unknown backup type: " + backup.type());
    }
    invalidateCatalogCache();
    log.info("VTM admin restored backup {} ({})", id, backup.type());
  }

  @Transactional
  public void deleteBackup(Long id) {
    int deleted = jdbcTemplate.update("DELETE FROM vtm_admin_backups WHERE id = ?", id);
    if (deleted == 0) {
      throw new ResourceNotFoundException("Backup", "id", id);
    }
  }

  @Transactional(readOnly = true)
  public BackupDownload getBackupDownload(Long id) {
    BackupRow backup = loadBackup(id);
    return new BackupDownload(
        backup.name() + ".json", prettyJson(backup.payload()));
  }

  public record TableExportData(
      String table,
      List<String> columns,
      List<Map<String, Object>> rows) {
  }

  public record BackupDownload(String filename, String content) {
  }

  // ── Snapshots / restore ──────────────────────────────────────

  private VtmTableSnapshot snapshotTable(String table) {
    List<ColumnMeta> columns = columnMetas(table);
    Set<String> primaryKey = Set.copyOf(primaryKeyColumns(table));
    List<VtmColumnSnapshot> columnSnapshots = columns.stream()
        .map(column -> new VtmColumnSnapshot(
            column.name(),
            restoreType(column),
            column.nullable(),
            primaryKey.contains(column.name()),
            column.defaultValue()))
        .toList();
    List<Map<String, Object>> rows = jdbcTemplate.query(
        "SELECT * FROM " + quote(table),
        (rs, rowNum) -> readRow(rs));
    return new VtmTableSnapshot(table, columnSnapshots, rows);
  }

  private void restoreTableSnapshot(VtmTableSnapshot snapshot) {
    if (snapshot == null || snapshot.name() == null) {
      throw new BadRequestException("Invalid table backup");
    }
    String table = snapshot.name().toLowerCase(Locale.ROOT);
    validateRestorableTableName(table);
    if (snapshot.columns() == null || snapshot.columns().isEmpty()) {
      throw new BadRequestException("Backup contains no columns for " + table);
    }

    if (managedTableNames().contains(table)) {
      jdbcTemplate.execute("DROP TABLE " + quote(table));
    }
    createTableFromSnapshot(snapshot);
    insertSnapshotRows(table, snapshot.columns(), snapshot.rows());
    resetSequences(table, snapshot.columns());
  }

  private void restoreRowSnapshot(VtmRowSnapshot snapshot) {
    if (snapshot == null || snapshot.tableName() == null || snapshot.values() == null) {
      throw new BadRequestException("Invalid row backup");
    }
    String table = requireManagedTable(snapshot.tableName());
    Map<String, ColumnMeta> columns = columnMap(table);
    List<String> names = new ArrayList<>();
    List<String> placeholders = new ArrayList<>();
    List<Object> args = new ArrayList<>();
    for (Map.Entry<String, Object> entry : snapshot.values().entrySet()) {
      ColumnMeta meta = columns.get(entry.getKey());
      if (meta == null) {
        continue;
      }
      names.add(meta.name());
      placeholders.add("?" + parameterCast(meta));
      args.add(normalizeInput(entry.getValue()));
    }
    if (names.isEmpty()) {
      throw new BadRequestException("Backup row has no columns matching " + table);
    }
    String sql = "INSERT INTO " + quote(table) + " ("
        + names.stream().map(this::quote).collect(Collectors.joining(", "))
        + ") VALUES (" + String.join(", ", placeholders) + ")";
    jdbcTemplate.update(sql, args.toArray());
  }

  private void restoreDatabaseSnapshot(VtmDatabaseSnapshot snapshot) {
    if (snapshot == null || snapshot.tables() == null) {
      throw new BadRequestException("Invalid database backup");
    }
    for (String table : managedTableNames()) {
      jdbcTemplate.execute("DROP TABLE " + quote(table) + " CASCADE");
    }
    for (VtmTableSnapshot table : snapshot.tables()) {
      restoreTableSnapshot(table);
    }
  }

  private void createTableFromSnapshot(VtmTableSnapshot snapshot) {
    List<String> definitions = new ArrayList<>();
    List<String> primaryKey = new ArrayList<>();
    Set<String> seen = new LinkedHashSet<>();
    for (VtmColumnSnapshot column : snapshot.columns()) {
      String name = validateColumnName(column.name());
      if (!seen.add(name)) {
        throw new BadRequestException("Duplicate column in backup: " + name);
      }
      String type = validateRestoreType(column.type());
      boolean notNull = !column.nullable() || column.primaryKey();
      definitions.add(quote(name) + " " + type + (notNull ? " NOT NULL" : ""));
      if (column.primaryKey()) {
        primaryKey.add(name);
      }
    }
    if (!primaryKey.isEmpty()) {
      definitions.add("PRIMARY KEY ("
          + primaryKey.stream().map(this::quote).collect(Collectors.joining(", ")) + ")");
    }
    jdbcTemplate.execute("CREATE TABLE " + quote(snapshot.name())
        + " (" + String.join(", ", definitions) + ")");
  }

  private void insertSnapshotRows(
      String table, List<VtmColumnSnapshot> columns, List<Map<String, Object>> rows) {
    if (rows == null || rows.isEmpty()) {
      return;
    }
    String names = columns.stream().map(column -> quote(column.name()))
        .collect(Collectors.joining(", "));
    String placeholders = columns.stream()
        .map(column -> "?" + parameterCastForRestore(column.type()))
        .collect(Collectors.joining(", "));
    String sql = "INSERT INTO " + quote(table) + " (" + names + ") VALUES ("
        + placeholders + ")";
    List<Object[]> batch = new ArrayList<>();
    for (Map<String, Object> row : rows) {
      Object[] args = new Object[columns.size()];
      for (int i = 0; i < columns.size(); i++) {
        args[i] = normalizeInput(row.get(columns.get(i).name()));
      }
      batch.add(args);
    }
    jdbcTemplate.batchUpdate(sql, batch);
  }

  private void resetSequences(String table, List<VtmColumnSnapshot> columns) {
    for (VtmColumnSnapshot column : columns) {
      boolean sequenceColumn = "BIGSERIAL".equalsIgnoreCase(column.type())
          || "SERIAL".equalsIgnoreCase(column.type())
          || (column.defaultValue() != null && column.defaultValue().contains("nextval("));
      if (!sequenceColumn) {
        continue;
      }
      String sequence = jdbcTemplate.queryForObject(
          "SELECT pg_get_serial_sequence(?, ?)", String.class,
          "public." + table, column.name());
      if (sequence == null) {
        continue;
      }
      String setval = "SELECT setval(?::regclass, "
          + "COALESCE((SELECT MAX(" + quote(column.name()) + ") FROM " + quote(table) + "), 1), "
          + "(SELECT COUNT(*) FROM " + quote(table) + ") > 0)";
      jdbcTemplate.queryForObject(setval, Long.class, sequence);
    }
  }

  // ── Metadata helpers ─────────────────────────────────────────

  private List<String> managedTableNames() {
    return jdbcTemplate.queryForList("""
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_type = 'BASE TABLE'
          AND table_name ~ '^vtm_'
          AND table_name !~ '^vtm_admin_'
        ORDER BY table_name
        """, String.class);
  }

  private String requireManagedTable(String rawTable) {
    if (rawTable == null) {
      throw new BadRequestException("Table name is required");
    }
    String table = rawTable.trim().toLowerCase(Locale.ROOT);
    if (!IDENTIFIER.matcher(table).matches()
        || !table.startsWith(TABLE_PREFIX)
        || table.startsWith(ADMIN_TABLE_PREFIX)) {
      throw new BadRequestException("Only VtM tables can be managed: " + rawTable);
    }
    if (!managedTableNames().contains(table)) {
      throw new ResourceNotFoundException("Table", "name", rawTable);
    }
    return table;
  }

  private void validateNewTableName(String table) {
    if (!IDENTIFIER.matcher(table).matches()
        || !table.startsWith(TABLE_PREFIX)
        || table.startsWith(ADMIN_TABLE_PREFIX)) {
      throw new BadRequestException(
          "New table names must start with vtm_ and contain only a-z, 0-9 and _");
    }
  }

  private void validateRestorableTableName(String table) {
    if (!IDENTIFIER.matcher(table).matches()
        || !table.startsWith(TABLE_PREFIX)
        || table.startsWith(ADMIN_TABLE_PREFIX)) {
      throw new BadRequestException("Invalid table name in backup: " + table);
    }
  }

  private String validateColumnName(String rawColumn) {
    if (rawColumn == null) {
      throw new BadRequestException("Column name is required");
    }
    String column = rawColumn.trim().toLowerCase(Locale.ROOT);
    if (!IDENTIFIER.matcher(column).matches()) {
      throw new BadRequestException("Invalid column name: " + rawColumn);
    }
    return column;
  }

  private String normalizeCreateType(String rawType) {
    String type = rawType == null ? "" : rawType.trim().toUpperCase(Locale.ROOT);
    String compact = type.replaceAll("\\s+", " ");
    if (!CREATE_TYPES.contains(compact)) {
      throw new BadRequestException("Unsupported column type: " + rawType);
    }
    return compact;
  }

  private String normalizeAlterType(String rawType) {
    String type = rawType == null ? "" : rawType.trim().toUpperCase(Locale.ROOT);
    String compact = type.replaceAll("\\s+", " ");
    if (!ALTER_TYPES.contains(compact)) {
      throw new BadRequestException("Unsupported column type: " + rawType);
    }
    return compact;
  }

  private String validateRestoreType(String rawType) {
    String type = rawType == null ? "" : rawType.trim().toUpperCase(Locale.ROOT);
    String compact = type.replaceAll("\\s+", " ");
    if (!RESTORE_TYPE.matcher(compact).matches()) {
      throw new BadRequestException("Unsupported type in backup: " + rawType);
    }
    return compact;
  }

  private List<ColumnMeta> columnMetas(String table) {
    return jdbcTemplate.query("""
        SELECT column_name, data_type, udt_name, is_nullable, column_default,
               ordinal_position, character_maximum_length, numeric_precision, numeric_scale
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = ?
        ORDER BY ordinal_position
        """, (rs, rowNum) -> new ColumnMeta(
        rs.getString("column_name"),
        rs.getString("data_type"),
        rs.getString("udt_name"),
        "YES".equalsIgnoreCase(rs.getString("is_nullable")),
        rs.getString("column_default"),
        rs.getInt("ordinal_position"),
        (Integer) rs.getObject("character_maximum_length"),
        (Integer) rs.getObject("numeric_precision"),
        (Integer) rs.getObject("numeric_scale")), table);
  }

  private Map<String, ColumnMeta> columnMap(String table) {
    Map<String, ColumnMeta> map = new LinkedHashMap<>();
    for (ColumnMeta column : columnMetas(table)) {
      map.put(column.name(), column);
    }
    return map;
  }

  private ColumnMeta findColumn(String table, String column) {
    ColumnMeta found = columnMap(table).get(column);
    if (found == null) {
      throw new ResourceNotFoundException("Column", "name", table + "." + column);
    }
    return found;
  }

  private void ensureColumnMissing(String table, String column) {
    if (columnMap(table).containsKey(column)) {
      throw new BadRequestException("Column already exists: " + table + "." + column);
    }
  }

  private List<String> primaryKeyColumns(String table) {
    return jdbcTemplate.queryForList("""
        SELECT kcu.column_name
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu
          ON kcu.constraint_name = tc.constraint_name
         AND kcu.table_schema = tc.table_schema
         AND kcu.table_name = tc.table_name
        WHERE tc.constraint_type = 'PRIMARY KEY'
          AND tc.table_schema = 'public'
          AND tc.table_name = ?
        ORDER BY kcu.ordinal_position
        """, String.class, table);
  }

  private long countRows(String table) {
    Long count = VtmAdminSql.retryOnStalePlan(() -> jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM " + quote(table), Long.class));
    return count == null ? 0 : count;
  }

  private VtmColumnInfo toColumnInfo(ColumnMeta column, Set<String> primaryKey) {
    return new VtmColumnInfo(
        column.name(),
        displayType(column),
        column.nullable(),
        column.defaultValue(),
        primaryKey.contains(column.name()),
        column.ordinalPosition());
  }

  private String displayType(ColumnMeta column) {
    if ("USER-DEFINED".equalsIgnoreCase(column.dataType())) {
      return column.udtName();
    }
    if ("character varying".equalsIgnoreCase(column.dataType())) {
      return column.characterMaximumLength() == null
          ? "varchar"
          : "varchar(" + column.characterMaximumLength() + ")";
    }
    if ("numeric".equalsIgnoreCase(column.dataType())) {
      if (column.numericPrecision() != null && column.numericScale() != null) {
        return "numeric(" + column.numericPrecision() + "," + column.numericScale() + ")";
      }
      return "numeric";
    }
    return column.dataType();
  }

  private String restoreType(ColumnMeta column) {
    String dataType = column.dataType() == null ? "" : column.dataType().toLowerCase(Locale.ROOT);
    if (column.defaultValue() != null && column.defaultValue().contains("nextval(")) {
      return "bigint".equals(dataType) ? "BIGSERIAL" : "SERIAL";
    }
    return switch (dataType) {
      case "character varying" -> column.characterMaximumLength() == null
          ? "TEXT"
          : "VARCHAR(" + column.characterMaximumLength() + ")";
      case "timestamp with time zone" -> "TIMESTAMPTZ";
      case "timestamp without time zone" -> "TIMESTAMP";
      case "double precision" -> "DOUBLE PRECISION";
      case "real" -> "REAL";
      case "user-defined" -> column.udtName();
      case "numeric" -> column.numericPrecision() != null && column.numericScale() != null
          ? "NUMERIC(" + column.numericPrecision() + "," + column.numericScale() + ")"
          : "NUMERIC";
      default -> dataType.toUpperCase(Locale.ROOT);
    };
  }

  private Map<String, Object> readRow(ResultSet rs) throws SQLException {
    ResultSetMetaData metadata = rs.getMetaData();
    Map<String, Object> row = new LinkedHashMap<>();
    for (int i = 1; i <= metadata.getColumnCount(); i++) {
      row.put(metadata.getColumnLabel(i), normalizeValue(rs.getObject(i)));
    }
    return row;
  }

  private Object normalizeValue(Object value) {
    if (value == null) {
      return null;
    }
    if (value instanceof Timestamp timestamp) {
      return timestamp.toLocalDateTime().toString();
    }
    if (value instanceof java.sql.Date date) {
      return date.toLocalDate().toString();
    }
    if (value instanceof java.sql.Time time) {
      return time.toLocalTime().toString();
    }
    if (value instanceof byte[] bytes) {
      return Base64.getEncoder().encodeToString(bytes);
    }
    return value.toString();
  }

  private Object normalizeInput(Object value) {
    if (value == null) {
      return null;
    }
    if (value instanceof Map<?, ?> || value instanceof List<?>) {
      return value.toString();
    }
    return value;
  }

  private Map<String, Object> requirePrimaryKey(
      VtmRowMutationRequest request, List<String> primaryKey) {
    Map<String, Object> supplied = request == null ? null : request.primaryKey();
    if (supplied == null) {
      throw new BadRequestException("Primary key values are required");
    }
    Map<String, Object> result = new LinkedHashMap<>();
    for (String key : primaryKey) {
      if (!supplied.containsKey(key)) {
        throw new BadRequestException("Missing primary key column: " + key);
      }
      result.put(key, supplied.get(key));
    }
    return result;
  }

  private Map<String, Object> findRowByPrimaryKey(
      String table, List<String> primaryKey, Map<String, Object> keyValues) {
    Map<String, ColumnMeta> columns = columnMap(table);
    String sql = "SELECT * FROM " + quote(table) + " WHERE "
        + primaryKey.stream()
        .map(key -> quote(key) + " = ?" + parameterCast(columns.get(key)))
        .collect(Collectors.joining(" AND ")) + " LIMIT 1";
    List<Map<String, Object>> rows = jdbcTemplate.query(
        sql,
        ps -> {
          int index = 1;
          for (String key : primaryKey) {
            ps.setObject(index++, normalizeInput(keyValues.get(key)));
          }
        },
        (rs, rowNum) -> readRow(rs));
    return rows.isEmpty() ? null : rows.get(0);
  }

  // ── Backup persistence ───────────────────────────────────────

  private VtmBackupInfo saveBackup(
      String name, String type, String tableName, Object payload, long rowCount) {
    try {
      String json = objectMapper.writeValueAsString(payload);
      return jdbcTemplate.queryForObject("""
          INSERT INTO vtm_admin_backups (name, backup_type, table_name, payload)
          VALUES (?, ?, ?, ?::jsonb)
          RETURNING id, created_at
          """, (rs, rowNum) -> new VtmBackupInfo(
          rs.getLong("id"),
          name,
          type,
          tableName,
          rowCount,
          timestampString(rs.getTimestamp("created_at"))),
          name, type, tableName, json);
    } catch (JsonProcessingException e) {
      throw new IllegalStateException("Could not serialize backup", e);
    }
  }

  private BackupRow loadBackup(Long id) {
    List<BackupRow> rows = jdbcTemplate.query("""
        SELECT name, backup_type, payload::text AS payload
        FROM vtm_admin_backups
        WHERE id = ?
        """, (rs, rowNum) -> new BackupRow(
        rs.getString("name"),
        rs.getString("backup_type"),
        rs.getString("payload")), id);
    if (rows.isEmpty()) {
      throw new ResourceNotFoundException("Backup", "id", id);
    }
    return rows.get(0);
  }

  private long payloadRowCount(String type, String payload) {
    try {
      return switch (type) {
        case "TABLE" -> objectMapper.readTree(payload).path("rows").size();
        case "ROW" -> 1;
        case "DATABASE" -> {
          long total = 0;
          for (var table : objectMapper.readTree(payload).path("tables")) {
            total += table.path("rows").size();
          }
          yield total;
        }
        default -> 0;
      };
    } catch (JsonProcessingException e) {
      return 0;
    }
  }

  private <T> T read(String payload, Class<T> type) {
    try {
      return objectMapper.readValue(payload, type);
    } catch (JsonProcessingException e) {
      throw new BadRequestException("Backup payload is not valid: " + e.getMessage());
    }
  }

  private String prettyJson(String payload) {
    try {
      Object value = objectMapper.readValue(payload, Object.class);
      return objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(value);
    } catch (JsonProcessingException e) {
      return payload;
    }
  }

  private String timestampString(Timestamp timestamp) {
    return timestamp == null ? null : timestamp.toLocalDateTime().toString();
  }

  private String quote(String identifier) {
    return '"' + identifier + '"';
  }

  private String parameterCast(ColumnMeta column) {
    String dataType = column.dataType() == null
        ? ""
        : column.dataType().toLowerCase(Locale.ROOT);
    return switch (dataType) {
      case "integer" -> "::integer";
      case "bigint" -> "::bigint";
      case "smallint" -> "::smallint";
      case "numeric" -> "::numeric";
      case "real" -> "::real";
      case "double precision" -> "::double precision";
      case "boolean" -> "::boolean";
      case "date" -> "::date";
      case "time without time zone" -> "::time";
      case "time with time zone" -> "::timetz";
      case "timestamp without time zone" -> "::timestamp";
      case "timestamp with time zone" -> "::timestamptz";
      case "jsonb" -> "::jsonb";
      case "json" -> "::json";
      case "uuid" -> "::uuid";
      case "bytea" -> "::bytea";
      case "user-defined" -> "::" + quote(column.udtName());
      default -> "";
    };
  }

  private String parameterCastForRestore(String rawType) {
    String type = rawType == null ? "" : rawType.trim().toUpperCase(Locale.ROOT);
    if (type.startsWith("VARCHAR(") || type.equals("TEXT")) {
      return "";
    }
    if (type.startsWith("NUMERIC(")) {
      return "::numeric";
    }
    return switch (type) {
      case "BIGSERIAL", "BIGINT" -> "::bigint";
      case "SERIAL", "INTEGER" -> "::integer";
      case "SMALLINT" -> "::smallint";
      case "NUMERIC" -> "::numeric";
      case "BOOLEAN" -> "::boolean";
      case "DATE" -> "::date";
      case "TIMESTAMPTZ" -> "::timestamptz";
      case "TIMESTAMP" -> "::timestamp";
      case "JSONB" -> "::jsonb";
      case "UUID" -> "::uuid";
      case "DOUBLE PRECISION" -> "::double precision";
      case "REAL" -> "::real";
      default -> "::" + quote(rawType.trim().toLowerCase(Locale.ROOT));
    };
  }

  private void invalidateCatalogCache() {
    cacheManager.invalidate(CACHE_NAMESPACE);
  }

  private record ColumnMeta(
      String name,
      String dataType,
      String udtName,
      boolean nullable,
      String defaultValue,
      int ordinalPosition,
      Integer characterMaximumLength,
      Integer numericPrecision,
      Integer numericScale) {
  }

  private record BackupRow(String name, String type, String payload) {
  }
}
