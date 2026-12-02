package dev.ushki.livedndlist.service;

import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundBenefitResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundResponse;
import dev.ushki.livedndlist.entity.dndCharacter.background.Background;
import dev.ushki.livedndlist.mapper.BackgroundMapper;
import dev.ushki.livedndlist.repository.BackgroundRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class DndBackgroundService {

  private final BackgroundRepository backgroundRepository;
  private final BackgroundMapper backgroundMapper;

  public List<DndBackgroundResponse> getAllBackgrounds() {
    return backgroundRepository.findAll().stream()
        .map(backgroundMapper::toDto)
        .toList();
  }

  public List<DndBackgroundBenefitResponse> getBenefitsByBackground(String backgroundKey) {
    Optional<Background> background = backgroundRepository.findByKey(backgroundKey);
    if (background.isEmpty()) {
      log.error("No background found with key: {}", backgroundKey);
      return List.of();
    }
    return backgroundMapper.toBenefitDtos(background.get().getBenefits());
  }
}
