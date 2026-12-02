package dev.ushki.livedndlist.dto.vtm.admin;

public record VtmBackupInfo(
    Long id,
    String name,
    String backupType,
    String tableName,
    long rowCount,
    String createdAt) {
}
