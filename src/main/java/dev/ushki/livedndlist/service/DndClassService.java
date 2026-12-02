package dev.ushki.livedndlist.service;

import dev.ushki.livedndlist.dto.dnd.response.DndClassResponse;
import dev.ushki.livedndlist.mapper.DndClassMapper;
import dev.ushki.livedndlist.repository.DndClassRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DndClassService {

  private final DndClassRepository dndClassRepository;
  private final DndClassMapper dndClassMapper;

  public List<DndClassResponse> getAllClasses() {
    return dndClassRepository.findAll().stream()
        .map(dndClassMapper::toDto)
        .toList();
  }
}
