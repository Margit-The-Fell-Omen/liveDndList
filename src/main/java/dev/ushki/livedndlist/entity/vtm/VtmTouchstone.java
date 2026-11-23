package dev.ushki.livedndlist.entity.vtm;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

/**
 * A mortal touchstone anchoring a vampire's humanity to a Conviction.
 */
@Entity
@Table(name = "vtm_touchstones")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VtmTouchstone {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @EqualsAndHashCode.Include
  private Long id;

  @Column(name = "character_id", nullable = false)
  private Long characterId;

  @Column(name = "name", nullable = false)
  private String name;

  @Column(columnDefinition = "TEXT")
  private String conviction;

  @Column(columnDefinition = "TEXT")
  private String description;
}
