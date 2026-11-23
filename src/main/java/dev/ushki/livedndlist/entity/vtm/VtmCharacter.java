package dev.ushki.livedndlist.entity.vtm;

import dev.ushki.livedndlist.enums.BloodSeverity;
import dev.ushki.livedndlist.enums.BloodSurge;
import dev.ushki.livedndlist.enums.FeedingPenalty;
import dev.ushki.livedndlist.enums.MendAmount;
import dev.ushki.livedndlist.enums.PowerBonus;
import dev.ushki.livedndlist.enums.RouseReroll;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

/**
 * A vampire character belonging to a chronicle, a clan and a predator type.
 */
@Entity
@Table(name = "vtm_characters")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VtmCharacter {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @EqualsAndHashCode.Include
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "chronicle_id", nullable = false)
  @ToString.Exclude
  @EqualsAndHashCode.Exclude
  private VtmChronicle chronicle;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "clan_id", nullable = false)
  @ToString.Exclude
  @EqualsAndHashCode.Exclude
  private VtmClan clan;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "predator_type_id", nullable = false)
  @ToString.Exclude
  @EqualsAndHashCode.Exclude
  private VtmPredatorType predatorType;

  @Column(name = "name", nullable = false)
  private String name;

  @Column(columnDefinition = "TEXT")
  private String concept;

  @Column(columnDefinition = "TEXT")
  private String ambition;

  @Column(columnDefinition = "TEXT")
  private String desire;

  @Column(name = "generation")
  private Integer generation;

  @Column(name = "humanity")
  private Integer humanity;

  @Column(name = "blood_potency")
  private Integer bloodPotency;

  @Column(name = "sire")
  private String sire;

  @Column(name = "experience")
  private Integer experience;

  @Column(name = "health")
  private Integer health;

  @Column(name = "willpower")
  private Integer willpower;

  @Column(name = "hunger")
  private Integer hunger;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "blood_surge", columnDefinition = "blood_surge_type")
  private BloodSurge bloodSurge;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "blood_severity", columnDefinition = "blood_severity_type")
  private BloodSeverity bloodSeverity;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "feeding_penalty", columnDefinition = "feeding_penalty_type")
  private FeedingPenalty feedingPenalty;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "power_bonus", columnDefinition = "power_bonus_type")
  private PowerBonus powerBonus;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "mend_amount", columnDefinition = "mend_amount_type")
  private MendAmount mendAmount;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.NAMED_ENUM)
  @Column(name = "rouse_reroll", columnDefinition = "rouse_reroll_type")
  private RouseReroll rouseReroll;

  @Builder.Default
  @Embedded
  private VtmAttributes attributes = new VtmAttributes();

  @Builder.Default
  @Embedded
  private VtmSkills skills = new VtmSkills();

  @Column(name = "created_at", nullable = false)
  private LocalDateTime createdAt;

  @Column(name = "updated_at", nullable = false)
  private LocalDateTime updatedAt;

  @PrePersist
  protected void onCreate() {
    createdAt = LocalDateTime.now();
    updatedAt = LocalDateTime.now();
  }

  @PreUpdate
  protected void onUpdate() {
    updatedAt = LocalDateTime.now();
  }
}