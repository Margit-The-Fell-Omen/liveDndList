package dev.ushki.livedndlist.dto.vtm.admin;

public record VtmColumnDefinition(
    String name,
    String type,
    boolean nullable,
    boolean primaryKey) {
}
