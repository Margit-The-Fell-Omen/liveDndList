package dev.ushki.livedndlist.mapper;

import dev.ushki.livedndlist.dto.dnd.response.DndRaceResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndTraitResponse;
import dev.ushki.livedndlist.entity.dndCharacter.race.Race;
import dev.ushki.livedndlist.entity.dndCharacter.race.RaceTrait;
import dev.ushki.livedndlist.repository.RaceRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RaceMapper {

  private final RaceRepository raceRepository;
  private final DocumentMapper documentMapper;

  public DndRaceResponse toDto(Race entity) {
    if (entity == null) {
      return null;
    }

    DndRaceResponse dto = new DndRaceResponse();
    dto.setName(entity.getName());
    dto.setKey(entity.getKey());
    dto.setDesc(entity.getDescription());
    dto.setSubspecies(entity.isSubspecies());
    dto.setSubraceOf(entity.getParentRaceKey());
    dto.setDocument(documentMapper.toDto(entity.getDocument()));

    if (!entity.isSubspecies() && entity.getSubracesOfThis() != null) {
      dto.setSubraceOfThis(entity.getSubracesOfThis().stream()
          .flatMap(key -> raceRepository.findByKey(key).stream())
          .map(Race::getKey)
          .toList());
    }

    dto.setTraits(buildTraitDtos(entity.getTraits()));
    return dto;
  }

  private List<DndTraitResponse> buildTraitDtos(List<RaceTrait> traits) {
    if (traits == null || traits.isEmpty()) {
      return null;
    }

    return traits.stream()
        .map(trait -> new DndTraitResponse(
            trait.getName(),
            trait.getDescription(),
            trait.getType(),
            trait.getTraitOrder()))
        .toList();
  }
}
