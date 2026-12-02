package dev.ushki.livedndlist.mapper;

import dev.ushki.livedndlist.dto.dnd.response.DndClassFeatureResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndClassResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndClassTableDataResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndGainedAtResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndReferenceResponse;
import dev.ushki.livedndlist.entity.dndCharacter.dndClass.DndClass;
import dev.ushki.livedndlist.entity.dndCharacter.dndClass.DndClassFeature;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DndClassMapper {

  private final DocumentMapper documentMapper;

  public DndClassResponse toDto(DndClass entity) {
    if (entity == null) {
      return null;
    }

    DndClassResponse dto = new DndClassResponse();
    dto.setKey(entity.getKey());
    dto.setName(entity.getName());
    dto.setDesc(entity.getDescription());
    dto.setHitDice(entity.getHitDice());
    dto.setHitDiceName(entity.getHitDiceName());
    dto.setHitPointsOn1stLevel(entity.getHitPointsOn1stLevel());
    dto.setHitPointsOnHigherLevels(entity.getHitPointsOnHigherLevels());
    dto.setSavingThrows(entity.getSavingThrows());
    dto.setDocument(documentMapper.toDto(entity.getDocument()));

    if (entity.getParentDndClassKey() != null) {
      dto.setSubclassOf(new DndReferenceResponse(
          entity.getParentDndClassKey(), entity.getParentDndClassName()));
      if (entity.getSubclasses() != null) {
        dto.setSubclasses(entity.getSubclasses().stream()
            .map(sub -> new DndReferenceResponse(sub.getKey(), sub.getName()))
            .toList());
      }
    }

    if (entity.getFeatures() != null) {
      dto.setFeatures(entity.getFeatures().stream()
          .map(this::toFeatureDto)
          .toList());
    }

    return dto;
  }

  private DndClassFeatureResponse toFeatureDto(DndClassFeature entity) {
    if (entity == null) {
      return null;
    }

    DndClassFeatureResponse dto = new DndClassFeatureResponse();
    dto.setKey(entity.getKey());
    dto.setName(entity.getName());
    dto.setDesc(entity.getDescription());
    dto.setFeatureType(entity.getFeatureType());

    if (entity.getGainedAt() != null) {
      dto.setGainedAt(entity.getGainedAt().stream()
          .map(g -> new DndGainedAtResponse(g.getLevel(), g.getDetail()))
          .toList());
    }

    if (entity.getDataForClassTable() != null) {
      dto.setDataForClassTable(entity.getDataForClassTable().stream()
          .map(d -> new DndClassTableDataResponse(d.getLevel(), d.getColumnValue()))
          .toList());
    }

    return dto;
  }
}
