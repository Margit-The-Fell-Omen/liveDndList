package dev.ushki.livedndlist.controller.vtm;

import dev.ushki.livedndlist.dto.response.ApiResponse;
import dev.ushki.livedndlist.dto.vtm.admin.VtmAddColumnRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmBackupInfo;
import dev.ushki.livedndlist.dto.vtm.admin.VtmCreateTableRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmEditColumnRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryInfo;
import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmQueryResult;
import dev.ushki.livedndlist.dto.vtm.admin.VtmRowMutationRequest;
import dev.ushki.livedndlist.dto.vtm.admin.VtmTableData;
import dev.ushki.livedndlist.dto.vtm.admin.VtmTableSummary;
import dev.ushki.livedndlist.service.vtm.admin.VtmAdminDatabaseService;
import dev.ushki.livedndlist.service.vtm.admin.VtmAdminExportService;
import dev.ushki.livedndlist.service.vtm.admin.VtmAdminQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.nio.charset.StandardCharsets;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Temporary lab 7-8 database utility for the VtM module.
 *
 * <p>This controller is intentionally separate from the normal game APIs. It manages only
 * {@code vtm_*} tables (never {@code vtm_admin_*} utility tables) and exposes the stored
 * lab 5 / lab 6 query catalog without a free-form SQL endpoint.</p>
 */
@RestController
@RequestMapping("/api/v1/vtm/admin")
@RequiredArgsConstructor
@Tag(name = "VTM Database Admin", description = "Temporary VtM-only database utility")
@SecurityRequirement(name = "bearerAuth")
public class VtmAdminController {

  private static final MediaType XLSX = MediaType.parseMediaType(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

  private final VtmAdminDatabaseService databaseService;
  private final VtmAdminQueryService queryService;
  private final VtmAdminExportService exportService;

  // ── Tables ────────────────────────────────────────────────────

  @GetMapping("/tables")
  @Operation(summary = "List VtM tables")
  public ApiResponse<List<VtmTableSummary>> listTables() {
    return ApiResponse.success(databaseService.listTables());
  }

  @GetMapping("/tables/{table}")
  @Operation(summary = "Read a VtM table")
  public ApiResponse<VtmTableData> getTable(
      @PathVariable String table,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "50") int size) {
    return ApiResponse.success(databaseService.getTable(table, page, size));
  }

  @PostMapping("/tables")
  @Operation(summary = "Create a VtM table")
  public ApiResponse<VtmTableSummary> createTable(
      @RequestBody VtmCreateTableRequest request) {
    return ApiResponse.success(databaseService.createTable(request));
  }

  @DeleteMapping("/tables/{table}")
  @Operation(summary = "Drop a VtM table (automatic table backup)")
  public ApiResponse<VtmBackupInfo> dropTable(@PathVariable String table) {
    return ApiResponse.success(databaseService.dropTable(table));
  }

  @PostMapping("/tables/{table}/columns")
  @Operation(summary = "Add a column")
  public ApiResponse<Void> addColumn(
      @PathVariable String table,
      @RequestBody VtmAddColumnRequest request) {
    databaseService.addColumn(table, request);
    return ApiResponse.success(null);
  }

  @PutMapping("/tables/{table}/columns/{column}")
  @Operation(summary = "Rename or change the type of a column")
  public ApiResponse<Void> editColumn(
      @PathVariable String table,
      @PathVariable String column,
      @RequestBody VtmEditColumnRequest request) {
    databaseService.editColumn(table, column, request);
    return ApiResponse.success(null);
  }

  @DeleteMapping("/tables/{table}/columns/{column}")
  @Operation(summary = "Drop a column")
  public ApiResponse<Void> dropColumn(
      @PathVariable String table,
      @PathVariable String column) {
    databaseService.dropColumn(table, column);
    return ApiResponse.success(null);
  }

  @PostMapping("/tables/{table}/rows")
  @Operation(summary = "Insert a row")
  public ApiResponse<Void> insertRow(
      @PathVariable String table,
      @RequestBody VtmRowMutationRequest request) {
    databaseService.insertRow(table, request);
    return ApiResponse.success(null);
  }

  @PutMapping("/tables/{table}/rows")
  @Operation(summary = "Update a row by primary key")
  public ApiResponse<Void> updateRow(
      @PathVariable String table,
      @RequestBody VtmRowMutationRequest request) {
    databaseService.updateRow(table, request);
    return ApiResponse.success(null);
  }

  @DeleteMapping("/tables/{table}/rows")
  @Operation(summary = "Delete a row by primary key (automatic row backup)")
  public ApiResponse<Void> deleteRow(
      @PathVariable String table,
      @RequestBody VtmRowMutationRequest request) {
    databaseService.deleteRow(table, request);
    return ApiResponse.success(null);
  }

  @GetMapping("/tables/{table}/export")
  @Operation(summary = "Export a table to XLSX")
  public ResponseEntity<byte[]> exportTable(@PathVariable String table) {
    VtmAdminDatabaseService.TableExportData data = databaseService.getTableForExport(table);
    return xlsx(exportService.exportTable(data), data.table() + ".xlsx");
  }

  // ── Backups ───────────────────────────────────────────────────

  @GetMapping("/backups")
  @Operation(summary = "List backups")
  public ApiResponse<List<VtmBackupInfo>> listBackups() {
    return ApiResponse.success(databaseService.listBackups());
  }

  @PostMapping("/tables/{table}/backup")
  @Operation(summary = "Create a table backup")
  public ApiResponse<VtmBackupInfo> backupTable(@PathVariable String table) {
    return ApiResponse.success(databaseService.backupTable(table));
  }

  @PostMapping("/backups/database")
  @Operation(summary = "Create a whole VtM database backup")
  public ApiResponse<VtmBackupInfo> backupDatabase() {
    return ApiResponse.success(databaseService.backupDatabase());
  }

  @PostMapping("/backups/{id}/restore")
  @Operation(summary = "Restore a backup")
  public ApiResponse<Void> restoreBackup(@PathVariable Long id) {
    databaseService.restoreBackup(id);
    return ApiResponse.success(null);
  }

  @DeleteMapping("/backups/{id}")
  @Operation(summary = "Delete a backup")
  public ApiResponse<Void> deleteBackup(@PathVariable Long id) {
    databaseService.deleteBackup(id);
    return ApiResponse.success(null);
  }

  @GetMapping("/backups/{id}/download")
  @Operation(summary = "Download a backup as JSON")
  public ResponseEntity<byte[]> downloadBackup(@PathVariable Long id) {
    VtmAdminDatabaseService.BackupDownload backup = databaseService.getBackupDownload(id);
    return ResponseEntity.ok()
        .contentType(MediaType.APPLICATION_JSON)
        .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
            .filename(backup.filename()).build().toString())
        .body(backup.content().getBytes(StandardCharsets.UTF_8));
  }

  // ── Saved queries ─────────────────────────────────────────────

  @GetMapping("/queries")
  @Operation(summary = "List the stored lab 5 / lab 6 / custom query catalog")
  public ApiResponse<List<VtmQueryInfo>> listQueries(
      @RequestParam(required = false) String lab) {
    return ApiResponse.success(queryService.listQueries(lab));
  }

  @GetMapping("/queries/{id}")
  @Operation(summary = "Read one saved query")
  public ApiResponse<VtmQueryInfo> getQuery(@PathVariable Long id) {
    return ApiResponse.success(queryService.getQuery(id));
  }

  @PostMapping("/queries")
  @Operation(summary = "Save a custom read-only query")
  public ApiResponse<VtmQueryInfo> createQuery(@RequestBody VtmQueryRequest request) {
    return ApiResponse.success(queryService.createQuery(request));
  }

  @PutMapping("/queries/{id}")
  @Operation(summary = "Update a custom saved query")
  public ApiResponse<VtmQueryInfo> updateQuery(
      @PathVariable Long id,
      @RequestBody VtmQueryRequest request) {
    return ApiResponse.success(queryService.updateQuery(id, request));
  }

  @DeleteMapping("/queries/{id}")
  @Operation(summary = "Delete a custom saved query")
  public ApiResponse<Void> deleteQuery(@PathVariable Long id) {
    queryService.deleteQuery(id);
    return ApiResponse.success(null);
  }

  @PostMapping("/queries/{id}/run")
  @Operation(summary = "Run a stored query")
  public ApiResponse<VtmQueryResult> runQuery(@PathVariable Long id) {
    return ApiResponse.success(queryService.runQuery(id));
  }

  @GetMapping("/queries/{id}/export")
  @Operation(summary = "Export a saved query result to XLSX")
  public ResponseEntity<byte[]> exportQuery(@PathVariable Long id) {
    VtmQueryInfo query = queryService.getQuery(id);
    VtmQueryResult result = queryService.runQuery(id);
    String filename = query.name().replaceAll("[^a-zA-Z0-9._-]+", "_") + ".xlsx";
    return xlsx(exportService.exportQuery(result), filename);
  }

  private ResponseEntity<byte[]> xlsx(byte[] content, String filename) {
    return ResponseEntity.ok()
        .contentType(XLSX)
        .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
            .filename(filename).build().toString())
        .body(content);
  }
}
