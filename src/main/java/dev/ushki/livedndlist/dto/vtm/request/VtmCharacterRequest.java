package dev.ushki.livedndlist.dto.vtm.request;

import dev.ushki.livedndlist.entity.vtm.VtmAttributes;
import dev.ushki.livedndlist.entity.vtm.VtmSkills;
import dev.ushki.livedndlist.enums.BloodSeverity;
import dev.ushki.livedndlist.enums.BloodSurge;
import dev.ushki.livedndlist.enums.FeedingPenalty;
import dev.ushki.livedndlist.enums.MendAmount;
import dev.ushki.livedndlist.enums.PowerBonus;
import dev.ushki.livedndlist.enums.RouseReroll;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to create or update a VtM vampire character")
public class VtmCharacterRequest {

  @NotNull(message = "Clan is required")
  @Schema(description = "Clan id the character belongs to")
  private Long clanId;

  @NotNull(message = "Predator type is required")
  @Schema(description = "Predator type id of the character")
  private Long predatorTypeId;

  @NotBlank(message = "Character name is required")
  @Schema(description = "Character name", example = "Anna Livia")
  private String name;

  @Schema(description = "Character concept")
  private String concept;

  @Schema(description = "Character ambition")
  private String ambition;

  @Schema(description = "Character desire")
  private String desire;

  @Min(value = 1, message = "Generation must be at least 1")
  @Max(value = 16, message = "Generation must be at most 16")
  @Schema(description = "Vampire generation", example = "13")
  private Integer generation;

  @Min(value = 0, message = "Humanity must be at least 0")
  @Max(value = 10, message = "Humanity must be at most 10")
  @Schema(description = "Humanity rating", example = "7")
  private Integer humanity;

  @Min(value = 0, message = "Blood potency must be at least 0")
  @Max(value = 10, message = "Blood potency must be at most 10")
  @Schema(description = "Blood potency", example = "2")
  private Integer bloodPotency;

  @Schema(description = "VtM attributes (dot ratings 0-5)")
  private VtmAttributes attributes;

  @Schema(description = "VtM skills (dot ratings 0-5)")
  private VtmSkills skills;

  @Schema(description = "Sire of the vampire")
  private String sire;

  @Min(value = 0, message = "Experience must be at least 0")
  @Schema(description = "Experience points", example = "10")
  private Integer experience;

  @Min(value = 0, message = "Health must be at least 0")
  @Schema(description = "Maximum health", example = "6")
  private Integer health;

  @Min(value = 0, message = "Willpower must be at least 0")
  @Schema(description = "Maximum willpower", example = "5")
  private Integer willpower;

  @Min(value = 0, message = "Hunger must be at least 0")
  @Max(value = 5, message = "Hunger must be at most 5")
  @Schema(description = "Current hunger", example = "1")
  private Integer hunger;

  @Schema(description = "Blood surge dice (derived from blood potency)")
  private BloodSurge bloodSurge;

  @Schema(description = "Bane severity (derived from blood potency)")
  private BloodSeverity bloodSeverity;

  @Schema(description = "Feeding penalty (derived from blood potency)")
  private FeedingPenalty feedingPenalty;

  @Schema(description = "Power bonus dice (derived from blood potency)")
  private PowerBonus powerBonus;

  @Schema(description = "Superficial damage mended per Rouse Check (derived from blood potency)")
  private MendAmount mendAmount;

  @Schema(description = "Rouse Checks that may be re-rolled per night (derived from blood potency)")
  private RouseReroll rouseReroll;

  @Schema(description = "Reusable merits assigned to the character (replaces existing when provided)")
  private List<VtmMeritAssignmentRequest> merits;

  @Schema(description = "Reusable flaws assigned to the character (replaces existing when provided)")
  private List<VtmFlawAssignmentRequest> flaws;

  @Schema(description = "Mortal touchstones (replaces existing when provided)")
  private List<VtmTouchstoneRequest> touchstones;
}