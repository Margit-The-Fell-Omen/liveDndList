package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.List;
import java.util.Map;

public record VtmTableData(
    String name,
    List<VtmColumnInfo> columns,
    List<String> primaryKey,
    List<Map<String, Object>> rows,
    long totalRows,
    int page,
    int size) {
}
