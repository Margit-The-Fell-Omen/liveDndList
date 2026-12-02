package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.Map;

public record VtmRowSnapshot(String tableName, Map<String, Object> values) {
}
