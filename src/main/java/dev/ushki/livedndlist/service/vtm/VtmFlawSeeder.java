package dev.ushki.livedndlist.service.vtm;

import dev.ushki.livedndlist.dto.vtm.seed.VtmFlawSeed;
import dev.ushki.livedndlist.entity.vtm.VtmFlaw;
import dev.ushki.livedndlist.repository.vtm.VtmFlawRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a single reusable flaw from the standard catalog.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VtmFlawSeeder {

  private final VtmFlawRepository flawRepository;

  @Transactional
  public void seed(VtmFlawSeed seed) {
    if (seed == null || seed.getName() == null) {
      return;
    }
    VtmFlaw flaw = flawRepository.findByName(seed.getName())
        .orElseGet(() -> VtmFlaw.builder().name(seed.getName()).build());
    flaw.setCategory(seed.getCategory());
    flaw.setPoints(seed.getPoints() != null ? seed.getPoints() : 1);
    flaw.setDescription(seed.getDescription());
    flaw.setSourcebook(seed.getSourcebook());
    flawRepository.save(flaw);
  }
}
