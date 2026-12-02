package dev.ushki.livedndlist.mapper;

import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundBenefitResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundResponse;
import dev.ushki.livedndlist.entity.dndCharacter.background.Background;
import dev.ushki.livedndlist.entity.dndCharacter.background.BackgroundBenefit;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BackgroundMapper {

  private final DocumentMapper documentMapper;

  public DndBackgroundResponse toDto(Background entity) {
    if (entity == null) {
      return null;
    }

    DndBackgroundResponse dto = new DndBackgroundResponse();
    dto.setKey(entity.getKey());
    dto.setName(entity.getName());
    dto.setDesc(entity.getDesc());
    dto.setDocument(documentMapper.toDto(entity.getDocument()));

    if (entity.getBenefits() != null) {
      dto.setBenefits(entity.getBenefits().stream()
          .map(this::toBenefitDto)
          .toList());
    }

    return dto;
  }

  public DndBackgroundBenefitResponse toBenefitDto(BackgroundBenefit entity) {
    if (entity == null) {
      return null;
    }
    return new DndBackgroundBenefitResponse(
        entity.getName(), entity.getDesc(), entity.getType());
  }

  public List<DndBackgroundBenefitResponse> toBenefitDtos(List<BackgroundBenefit> benefits) {
    if (benefits == null) {
      return List.of();
    }
    return benefits.stream().map(this::toBenefitDto).toList();
  }
}
