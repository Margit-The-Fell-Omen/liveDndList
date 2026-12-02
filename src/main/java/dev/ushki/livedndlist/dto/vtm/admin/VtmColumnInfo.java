package dev.ushki.livedndlist.dto.vtm.admin;

public record VtmColumnInfo(
    String name,
    String dataType,
    boolean nullable,
    String defaultValue,
    boolean primaryKey,
    int ordinalPosition) {
}
