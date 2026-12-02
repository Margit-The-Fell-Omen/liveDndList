package dev.ushki.livedndlist.service;

import dev.ushki.livedndlist.dto.dnd.response.DndFeatResponse;
import dev.ushki.livedndlist.mapper.FeatMapper;
import dev.ushki.livedndlist.repository.DndFeatRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DndFeatService {

  private final DndFeatRepository featRepository;
  private final FeatMapper featMapper;

  public List<DndFeatResponse> getAllFeats() {
    return featRepository.findAll().stream()
        .map(featMapper::toDto)
        .toList();
  }
}
