package dev.ushki.livedndlist.dto.vtm.admin;

public record VtmColumnSnapshot(
    String name,
    String type,
    boolean nullable,
    boolean primaryKey,
    String defaultValue) {
}
