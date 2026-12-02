package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.List;

public record VtmDatabaseSnapshot(List<VtmTableSnapshot> tables, String createdAt) {
}
