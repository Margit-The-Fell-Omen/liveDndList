package dev.ushki.livedndlist.service;

import dev.ushki.livedndlist.dto.dnd.response.DndRaceResponse;
import dev.ushki.livedndlist.mapper.RaceMapper;
import dev.ushki.livedndlist.repository.RaceRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DndRaceService {

  private final RaceRepository raceRepository;
  private final RaceMapper raceMapper;

  public List<DndRaceResponse> getAllRaces() {
    return raceRepository.findAll().stream()
        .map(raceMapper::toDto)
        .toList();
  }
}
