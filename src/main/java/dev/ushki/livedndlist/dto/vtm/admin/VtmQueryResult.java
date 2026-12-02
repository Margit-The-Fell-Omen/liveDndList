package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.List;

public record VtmQueryResult(
    List<String> columns,
    List<List<Object>> rows,
    int rowCount,
    boolean truncated,
    long elapsedMs) {
}
