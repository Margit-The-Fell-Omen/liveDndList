package dev.ushki.livedndlist.entity.vtm;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * The nine VtM 5e attributes (dot ratings 0-5), grouped into Physical, Social and Mental.
 */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class VtmAttributes {

  @Builder.Default
  @Column(name = "strength", nullable = false)
  private Integer strength = 1;

  @Builder.Default
  @Column(name = "dexterity", nullable = false)
  private Integer dexterity = 1;

  @Builder.Default
  @Column(name = "stamina", nullable = false)
  private Integer stamina = 1;

  @Builder.Default
  @Column(name = "charisma", nullable = false)
  private Integer charisma = 1;

  @Builder.Default
  @Column(name = "manipulation", nullable = false)
  private Integer manipulation = 1;

  @Builder.Default
  @Column(name = "composure", nullable = false)
  private Integer composure = 1;

  @Builder.Default
  @Column(name = "intelligence", nullable = false)
  private Integer intelligence = 1;

  @Builder.Default
  @Column(name = "wits", nullable = false)
  private Integer wits = 1;

  @Builder.Default
  @Column(name = "resolve", nullable = false)
  private Integer resolve = 1;
}
