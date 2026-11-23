package dev.ushki.livedndlist.entity.vtm;

import dev.ushki.livedndlist.enums.TraitCategory;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Reusable merit from the standard VtM 5e catalog (shared across characters).
 */
@Entity
@Table(name = "vtm_merits")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VtmMerit {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @EqualsAndHashCode.Include
  private Long id;

  @Column(name = "name", nullable = false, unique = true)
  private String name;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "category", nullable = false, columnDefinition = "trait_category_type")
  private TraitCategory category;

  @Column(name = "points", nullable = false)
  private Integer points;

  @Column(columnDefinition = "TEXT")
  private String description;

  @Column(name = "sourcebook")
  private String sourcebook;
}
