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
 * The twenty-seven VtM 5e skills (dot ratings 0-5), grouped into Physical, Social and Mental.
 */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class VtmSkills {

  @Builder.Default
  @Column(name = "athletics", nullable = false)
  private Integer athletics = 0;

  @Builder.Default
  @Column(name = "brawl", nullable = false)
  private Integer brawl = 0;

  @Builder.Default
  @Column(name = "craft", nullable = false)
  private Integer craft = 0;

  @Builder.Default
  @Column(name = "drive", nullable = false)
  private Integer drive = 0;

  @Builder.Default
  @Column(name = "firearms", nullable = false)
  private Integer firearms = 0;

  @Builder.Default
  @Column(name = "larceny", nullable = false)
  private Integer larceny = 0;

  @Builder.Default
  @Column(name = "melee", nullable = false)
  private Integer melee = 0;

  @Builder.Default
  @Column(name = "stealth", nullable = false)
  private Integer stealth = 0;

  @Builder.Default
  @Column(name = "survival", nullable = false)
  private Integer survival = 0;

  @Builder.Default
  @Column(name = "animal_ken", nullable = false)
  private Integer animalKen = 0;

  @Builder.Default
  @Column(name = "etiquette", nullable = false)
  private Integer etiquette = 0;

  @Builder.Default
  @Column(name = "insight", nullable = false)
  private Integer insight = 0;

  @Builder.Default
  @Column(name = "intimidation", nullable = false)
  private Integer intimidation = 0;

  @Builder.Default
  @Column(name = "leadership", nullable = false)
  private Integer leadership = 0;

  @Builder.Default
  @Column(name = "performance", nullable = false)
  private Integer performance = 0;

  @Builder.Default
  @Column(name = "persuasion", nullable = false)
  private Integer persuasion = 0;

  @Builder.Default
  @Column(name = "streetwise", nullable = false)
  private Integer streetwise = 0;

  @Builder.Default
  @Column(name = "subterfuge", nullable = false)
  private Integer subterfuge = 0;

  @Builder.Default
  @Column(name = "academics", nullable = false)
  private Integer academics = 0;

  @Builder.Default
  @Column(name = "awareness", nullable = false)
  private Integer awareness = 0;

  @Builder.Default
  @Column(name = "finance", nullable = false)
  private Integer finance = 0;

  @Builder.Default
  @Column(name = "investigation", nullable = false)
  private Integer investigation = 0;

  @Builder.Default
  @Column(name = "medicine", nullable = false)
  private Integer medicine = 0;

  @Builder.Default
  @Column(name = "occult", nullable = false)
  private Integer occult = 0;

  @Builder.Default
  @Column(name = "politics", nullable = false)
  private Integer politics = 0;

  @Builder.Default
  @Column(name = "science", nullable = false)
  private Integer science = 0;

  @Builder.Default
  @Column(name = "technology", nullable = false)
  private Integer technology = 0;
}
