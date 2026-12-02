package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.Map;

public record VtmRowMutationRequest(Map<String, Object> values, Map<String, Object> primaryKey) {
}
