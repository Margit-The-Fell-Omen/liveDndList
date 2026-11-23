package dev.ushki.livedndlist.service.vtm;

import dev.ushki.livedndlist.dto.vtm.seed.VtmMeritSeed;
import dev.ushki.livedndlist.entity.vtm.VtmMerit;
import dev.ushki.livedndlist.repository.vtm.VtmMeritRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a single reusable merit from the standard catalog.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VtmMeritSeeder {

  private final VtmMeritRepository meritRepository;

  @Transactional
  public void seed(VtmMeritSeed seed) {
    if (seed == null || seed.getName() == null) {
      return;
    }
    VtmMerit merit = meritRepository.findByName(seed.getName())
        .orElseGet(() -> VtmMerit.builder().name(seed.getName()).build());
    merit.setCategory(seed.getCategory());
    merit.setPoints(seed.getPoints() != null ? seed.getPoints() : 1);
    merit.setDescription(seed.getDescription());
    merit.setSourcebook(seed.getSourcebook());
    meritRepository.save(merit);
  }
}
