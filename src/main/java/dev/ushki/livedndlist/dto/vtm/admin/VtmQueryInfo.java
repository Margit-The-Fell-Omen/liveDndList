package dev.ushki.livedndlist.dto.vtm.admin;

public record VtmQueryInfo(
    Long id,
    String name,
    String lab,
    String description,
    String sql,
    boolean systemQuery,
    String createdAt,
    String updatedAt) {
}
