package dev.ushki.livedndlist.mapper.vtm;

import dev.ushki.livedndlist.dto.vtm.request.VtmCharacterRequest;
import dev.ushki.livedndlist.dto.vtm.response.CharacterFlawResponse;
import dev.ushki.livedndlist.dto.vtm.response.CharacterMeritResponse;
import dev.ushki.livedndlist.dto.vtm.response.DisciplineDotsResponse;
import dev.ushki.livedndlist.dto.vtm.response.MortalMaskResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmCharacterResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmPowerResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmTouchstoneResponse;
import dev.ushki.livedndlist.entity.vtm.VtmAttributes;
import dev.ushki.livedndlist.entity.vtm.VtmCharacter;
import dev.ushki.livedndlist.entity.vtm.VtmCharacterDiscipline;
import dev.ushki.livedndlist.entity.vtm.VtmCharacterFlaw;
import dev.ushki.livedndlist.entity.vtm.VtmCharacterMerit;
import dev.ushki.livedndlist.entity.vtm.VtmClan;
import dev.ushki.livedndlist.entity.vtm.VtmChronicle;
import dev.ushki.livedndlist.entity.vtm.VtmDiscipline;
import dev.ushki.livedndlist.entity.vtm.VtmFlaw;
import dev.ushki.livedndlist.entity.vtm.VtmMerit;
import dev.ushki.livedndlist.entity.vtm.VtmMortalMask;
import dev.ushki.livedndlist.entity.vtm.VtmPredatorType;
import dev.ushki.livedndlist.entity.vtm.VtmSkills;
import dev.ushki.livedndlist.entity.vtm.VtmTouchstone;
import dev.ushki.livedndlist.repository.vtm.VtmCharacterDisciplineRepository;
import dev.ushki.livedndlist.repository.vtm.VtmCharacterFlawRepository;
import dev.ushki.livedndlist.repository.vtm.VtmCharacterMeritRepository;
import dev.ushki.livedndlist.repository.vtm.VtmDisciplineRepository;
import dev.ushki.livedndlist.repository.vtm.VtmFlawRepository;
import dev.ushki.livedndlist.repository.vtm.VtmMeritRepository;
import dev.ushki.livedndlist.repository.vtm.VtmMortalMaskRepository;
import dev.ushki.livedndlist.repository.vtm.VtmPowerRepository;
import dev.ushki.livedndlist.repository.vtm.VtmTouchstoneRepository;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VtmCharacterMapper {

  private final VtmCatalogMapper catalogMapper;
  private final VtmCharacterDisciplineRepository disciplineRepository;
  private final VtmDisciplineRepository disciplineCatalogRepository;
  private final VtmPowerRepository powerRepository;
  private final VtmMortalMaskRepository maskRepository;
  private final VtmCharacterMeritRepository characterMeritRepository;
  private final VtmMeritRepository meritRepository;
  private final VtmCharacterFlawRepository characterFlawRepository;
  private final VtmFlawRepository flawRepository;
  private final VtmTouchstoneRepository touchstoneRepository;

  public VtmCharacter toEntity(
      VtmCharacterRequest request,
      VtmChronicle chronicle,
      VtmClan clan,
      VtmPredatorType predatorType) {
    return VtmCharacter.builder()
        .chronicle(chronicle)
        .clan(clan)
        .predatorType(predatorType)
        .name(request.getName())
        .concept(request.getConcept())
        .ambition(request.getAmbition())
        .desire(request.getDesire())
        .generation(request.getGeneration())
        .humanity(request.getHumanity())
        .bloodPotency(request.getBloodPotency())
        .sire(request.getSire())
        .experience(request.getExperience())
        .health(request.getHealth())
        .willpower(request.getWillpower())
        .hunger(request.getHunger())
        .bloodSurge(request.getBloodSurge())
        .bloodSeverity(request.getBloodSeverity())
        .feedingPenalty(request.getFeedingPenalty())
        .powerBonus(request.getPowerBonus())
        .mendAmount(request.getMendAmount())
        .rouseReroll(request.getRouseReroll())
        .attributes(request.getAttributes() != null ? request.getAttributes() : new VtmAttributes())
        .skills(request.getSkills() != null ? request.getSkills() : new VtmSkills())
        .build();
  }

  /**
   * Assembles the full character response including learned disciplines with their
   * dots and the powers available at that dot level, plus the mortal mask (if any).
   */
  public VtmCharacterResponse toResponse(VtmCharacter character) {
    if (character == null) {
      return null;
    }

    List<DisciplineDotsResponse> disciplines = new ArrayList<>();
    List<VtmCharacterDiscipline> rows =
        disciplineRepository.findByCharacterId(character.getId());
    for (VtmCharacterDiscipline row : rows) {
      Long disciplineId = row.getId().getDisciplineId();
      VtmDiscipline discipline = disciplineCatalogRepository.findById(disciplineId).orElse(null);
      if (discipline == null) {
        continue;
      }

      List<VtmPowerResponse> powers =
          catalogMapper.toPowerResponses(
              powerRepository.findByDisciplineIdAndLevelLessThanEqualOrderByLevelAscNameAsc(
                  disciplineId, row.getDots()));

      disciplines.add(DisciplineDotsResponse.builder()
          .disciplineId(discipline.getId())
          .disciplineName(discipline.getName())
          .disciplineType(discipline.getDisciplineType())
          .dots(row.getDots())
          .powers(powers)
          .build());
    }

    VtmMortalMask mask = maskRepository.findByCharacterId(character.getId()).orElse(null);

    List<CharacterMeritResponse> merits = new ArrayList<>();
    for (VtmCharacterMerit row : characterMeritRepository.findByCharacterId(character.getId())) {
      VtmMerit merit = meritRepository.findById(row.getId().getMeritId()).orElse(null);
      if (merit == null) {
        continue;
      }
      merits.add(CharacterMeritResponse.builder()
          .meritId(merit.getId())
          .name(merit.getName())
          .category(merit.getCategory())
          .points(merit.getPoints())
          .dots(row.getDots())
          .details(row.getDetails())
          .build());
    }

    List<CharacterFlawResponse> flaws = new ArrayList<>();
    for (VtmCharacterFlaw row : characterFlawRepository.findByCharacterId(character.getId())) {
      VtmFlaw flaw = flawRepository.findById(row.getId().getFlawId()).orElse(null);
      if (flaw == null) {
        continue;
      }
      flaws.add(CharacterFlawResponse.builder()
          .flawId(flaw.getId())
          .name(flaw.getName())
          .category(flaw.getCategory())
          .points(flaw.getPoints())
          .dots(row.getDots())
          .details(row.getDetails())
          .build());
    }

    List<VtmTouchstoneResponse> touchstones = touchstoneRepository
        .findByCharacterId(character.getId())
        .stream()
        .map(t -> VtmTouchstoneResponse.builder()
            .id(t.getId())
            .name(t.getName())
            .conviction(t.getConviction())
            .description(t.getDescription())
            .build())
        .toList();

    return VtmCharacterResponse.builder()
        .id(character.getId())
        .chronicleId(character.getChronicle() != null ? character.getChronicle().getId() : null)
        .name(character.getName())
        .concept(character.getConcept())
        .ambition(character.getAmbition())
        .desire(character.getDesire())
        .generation(character.getGeneration())
        .humanity(character.getHumanity())
        .bloodPotency(character.getBloodPotency())
        .sire(character.getSire())
        .experience(character.getExperience())
        .health(character.getHealth())
        .willpower(character.getWillpower())
        .hunger(character.getHunger())
        .bloodSurge(character.getBloodSurge())
        .bloodSeverity(character.getBloodSeverity())
        .feedingPenalty(character.getFeedingPenalty())
        .powerBonus(character.getPowerBonus())
        .mendAmount(character.getMendAmount())
        .rouseReroll(character.getRouseReroll())
        .attributes(character.getAttributes())
        .skills(character.getSkills())
        .merits(merits)
        .flaws(flaws)
        .touchstones(touchstones)
        .clanId(character.getClan() != null ? character.getClan().getId() : null)
        .clanName(character.getClan() != null ? character.getClan().getName() : null)
        .predatorTypeId(
            character.getPredatorType() != null ? character.getPredatorType().getId() : null)
        .predatorTypeName(
            character.getPredatorType() != null ? character.getPredatorType().getName() : null)
        .disciplines(disciplines)
        .mask(mask != null ? toMaskResponse(mask) : null)
        .createdAt(character.getCreatedAt())
        .updatedAt(character.getUpdatedAt())
        .build();
  }

  public MortalMaskResponse toMaskResponse(VtmMortalMask mask) {
    if (mask == null) {
      return null;
    }
    return MortalMaskResponse.builder()
        .id(mask.getId())
        .mortalName(mask.getMortalName())
        .occupation(mask.getOccupation())
        .coverStory(mask.getCoverStory())
        .description(mask.getDescription())
        .build();
  }
}