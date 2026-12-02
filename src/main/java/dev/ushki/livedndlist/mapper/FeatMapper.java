package dev.ushki.livedndlist.mapper;

import dev.ushki.livedndlist.dto.dnd.response.DndFeatResponse;
import dev.ushki.livedndlist.entity.dndCharacter.DndFeat;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FeatMapper {

  private final DocumentMapper documentMapper;

  public DndFeatResponse toDto(DndFeat entity) {
    if (entity == null) {
      return null;
    }

    return DndFeatResponse.builder()
        .name(entity.getName())
        .desc(entity.getDesc())
        .key(entity.getKey())
        .type(entity.getType())
        .hasPrerequisite(entity.isHasPrerequisite())
        .prerequisite(entity.getPrerequisite())
        .benefits(entity.getBenefits())
        .document(documentMapper.toDto(entity.getDocument()))
        .build();
  }
}
