package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.List;
import java.util.Map;

public record VtmTableSnapshot(
    String name,
    List<VtmColumnSnapshot> columns,
    List<Map<String, Object>> rows) {
}
