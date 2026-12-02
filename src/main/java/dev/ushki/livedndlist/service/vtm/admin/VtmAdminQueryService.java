package dev.ushki.livedndlist.service.vtm.admin;

import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryInfo;
import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryResult;
import dev.ushki.livedndlist.exceptions.BadRequestException;
import dev.ushki.livedndlist.exceptions.ResourceNotFoundException;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.ResultSetExtractor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Read-only execution of the stored lab 5 / lab 6 query catalog and custom saved queries.
 * The application never lets a user type a lab query at runtime; the catalog is stored in
 * {@code vtm_admin_saved_queries} and the UI only selects, runs and exports those entries.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VtmAdminQueryService {

  private static final int MAX_ROWS = 1000;
  private static final Set<String> LABS = Set.of("LAB5", "LAB6", "CUSTOM");
  private static final Pattern FORBIDDEN = Pattern.compile(
      "(?s).*\\b(insert|update|delete|merge|drop|alter|create|truncate|grant|revoke|"
          + "call|copy|into|set|reset)\\b.*");

  private final JdbcTemplate jdbcTemplate;

  @Transactional(readOnly = true)
  public List<VtmQueryInfo> listQueries(String lab) {
    String normalizedLab = normalizeOptionalLab(lab);
    String sql = """
        SELECT id, name, lab, description, sql_text, system_query, created_at, updated_at
        FROM vtm_admin_saved_queries
        """ + (normalizedLab == null ? "" : "WHERE lab = ? ") + "ORDER BY lab, name";
    if (normalizedLab == null) {
      return jdbcTemplate.query(sql, (rs, rowNum) -> toInfo(rs));
    }
    return jdbcTemplate.query(sql, (rs, rowNum) -> toInfo(rs), normalizedLab);
  }

  @Transactional(readOnly = true)
  public VtmQueryInfo getQuery(Long id) {
    List<VtmQueryInfo> rows = jdbcTemplate.query("""
        SELECT id, name, lab, description, sql_text, system_query, created_at, updated_at
        FROM vtm_admin_saved_queries
        WHERE id = ?
        """, (rs, rowNum) -> toInfo(rs), id);
    if (rows.isEmpty()) {
      throw new ResourceNotFoundException("Query", "id", id);
    }
    return rows.get(0);
  }

  @Transactional
  public VtmQueryInfo createQuery(VtmQueryRequest request) {
    ValidatedQuery query = validate(request, true);
    return jdbcTemplate.queryForObject("""
        INSERT INTO vtm_admin_saved_queries (name, lab, description, sql_text, system_query)
        VALUES (?, ?, ?, ?, FALSE)
        RETURNING id, name, lab, description, sql_text, system_query, created_at, updated_at
        """, (rs, rowNum) -> toInfo(rs),
        query.name(), query.lab(), query.description(), query.sql());
  }

  @Transactional
  public VtmQueryInfo updateQuery(Long id, VtmQueryRequest request) {
    VtmQueryInfo existing = getQuery(id);
    if (existing.systemQuery()) {
      throw new BadRequestException("Seeded lab queries are read-only");
    }
    ValidatedQuery query = validate(request, false);
    return jdbcTemplate.queryForObject("""
        UPDATE vtm_admin_saved_queries
        SET name = ?, lab = ?, description = ?, sql_text = ?, updated_at = NOW()
        WHERE id = ?
        RETURNING id, name, lab, description, sql_text, system_query, created_at, updated_at
        """, (rs, rowNum) -> toInfo(rs),
        query.name(), query.lab(), query.description(), query.sql(), id);
  }

  @Transactional
  public void deleteQuery(Long id) {
    VtmQueryInfo existing = getQuery(id);
    if (existing.systemQuery()) {
      throw new BadRequestException("Seeded lab queries cannot be deleted");
    }
    jdbcTemplate.update("DELETE FROM vtm_admin_saved_queries WHERE id = ?", id);
  }

  @Transactional(readOnly = true)
  public VtmQueryResult runQuery(Long id) {
    VtmQueryInfo query = getQuery(id);
    String sql = sanitizeReadOnlySql(query.sql());
    long start = System.nanoTime();
    List<String> columns = new ArrayList<>();
    List<List<Object>> rows = new ArrayList<>();
    boolean[] truncated = {false};

    VtmAdminSql.retryOnStalePlan(() -> {
      columns.clear();
      rows.clear();
      truncated[0] = false;
      jdbcTemplate.query(sql, (ResultSetExtractor<Void>) rs -> {
        try {
          ResultSetMetaData metadata = rs.getMetaData();
          for (int i = 1; i <= metadata.getColumnCount(); i++) {
            columns.add(metadata.getColumnLabel(i));
          }
          while (rs.next()) {
            if (rows.size() >= MAX_ROWS) {
              truncated[0] = true;
              break;
            }
            List<Object> row = new ArrayList<>();
            for (int i = 1; i <= metadata.getColumnCount(); i++) {
              row.add(normalize(rs.getObject(i)));
            }
            rows.add(row);
          }
        } catch (SQLException e) {
          throw new BadRequestException("Query execution failed: " + e.getMessage());
        }
        return null;
      });
      return null;
    });
    long elapsed = (System.nanoTime() - start) / 1_000_000;
    log.info("VTM admin ran query {} ({} rows, {} ms)", id, rows.size(), elapsed);
    return new VtmQueryResult(columns, rows, rows.size(), truncated[0], elapsed);
  }

  private ValidatedQuery validate(VtmQueryRequest request, boolean creating) {
    if (request == null) {
      throw new BadRequestException("Query payload is required");
    }
    String name = request.name() == null ? "" : request.name().trim();
    if (name.isEmpty() || name.length() > 255) {
      throw new BadRequestException("Query name is required and must be at most 255 characters");
    }
    String lab = normalizeLab(request.lab());
    if (!LABS.contains(lab)) {
      throw new BadRequestException("Query lab must be LAB5, LAB6 or CUSTOM");
    }
    String sql = sanitizeReadOnlySql(request.sql());
    if (sql.length() > 20000) {
      throw new BadRequestException("Query text is too long");
    }
    return new ValidatedQuery(name, lab, request.description(), sql);
  }

  private String normalizeOptionalLab(String lab) {
    if (lab == null || lab.isBlank()) {
      return null;
    }
    String normalized = normalizeLab(lab);
    if (normalized == null || !LABS.contains(normalized)) {
      throw new BadRequestException("Unknown query lab: " + lab);
    }
    return normalized;
  }

  private String normalizeLab(String lab) {
    return lab == null ? null : lab.trim().toUpperCase(Locale.ROOT);
  }

  private String sanitizeReadOnlySql(String rawSql) {
    if (rawSql == null || rawSql.isBlank()) {
      throw new BadRequestException("Query SQL is required");
    }
    String sql = rawSql.trim();
    if (sql.endsWith(";")) {
      sql = sql.substring(0, sql.length() - 1).trim();
    }
    if (sql.contains(";")) {
      throw new BadRequestException("Multiple SQL statements are not allowed");
    }
    String lower = sql.toLowerCase(Locale.ROOT);
    if (!lower.startsWith("select") && !lower.startsWith("with")) {
      throw new BadRequestException("Only read-only SELECT queries are allowed");
    }
    if (FORBIDDEN.matcher(lower).matches()) {
      throw new BadRequestException("Only read-only SELECT queries are allowed");
    }
    return sql;
  }

  private VtmQueryInfo toInfo(ResultSet rs) throws SQLException {
    return new VtmQueryInfo(
        rs.getLong("id"),
        rs.getString("name"),
        rs.getString("lab"),
        rs.getString("description"),
        rs.getString("sql_text"),
        rs.getBoolean("system_query"),
        timestamp(rs.getTimestamp("created_at")),
        timestamp(rs.getTimestamp("updated_at")));
  }

  private String timestamp(Timestamp value) {
    return value == null ? null : value.toLocalDateTime().toString();
  }

  private Object normalize(Object value) {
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
    return value.toString();
  }

  private record ValidatedQuery(String name, String lab, String description, String sql) {
  }
}
