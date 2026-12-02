package dev.ushki.livedndlist.dto.vtm.admin;

import java.util.List;

public record VtmCreateTableRequest(String name, List<VtmColumnDefinition> columns) {
}
