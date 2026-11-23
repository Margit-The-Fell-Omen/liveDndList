package dev.ushki.livedndlist.entity.vtm;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

/**
 * Relationship between a vampire character and a reusable merit, holding the
 * character-specific dot rating and optional details.
 */
@Entity
@Table(name = "vtm_character_merits")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VtmCharacterMerit {

  @EmbeddedId
  @EqualsAndHashCode.Include
  private VtmCharacterMeritKey id;

  @Column(name = "dots")
  private Integer dots;

  @Column(columnDefinition = "TEXT")
  private String details;
}
