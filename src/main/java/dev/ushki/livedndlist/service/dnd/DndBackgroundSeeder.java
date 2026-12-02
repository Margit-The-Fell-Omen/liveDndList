package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.dto.dnd.seed.DndBackgroundSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndBenefitSeed;
import dev.ushki.livedndlist.entity.dndCharacter.background.Background;
import dev.ushki.livedndlist.entity.dndCharacter.background.BackgroundBenefit;
import dev.ushki.livedndlist.entity.dndCharacter.document.Document;
import dev.ushki.livedndlist.repository.BackgroundRepository;
import dev.ushki.livedndlist.repository.DocumentRepository;
import java.util.ArrayList;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a background and its benefits from a local JSON file.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DndBackgroundSeeder {

  private final BackgroundRepository backgroundRepository;
  private final DocumentRepository documentRepository;

  @Transactional
  public void seed(DndBackgroundSeed seed) {
    if (seed == null || seed.getKey() == null || seed.getKey().isBlank()) {
      return;
    }

    Background background = backgroundRepository.findByKey(seed.getKey())
        .orElseGet(() -> Background.builder().benefits(new ArrayList<>()).build());

    background.setKey(seed.getKey());
    background.setName(seed.getName());
    background.setDesc(seed.getDesc());
    background.setDocument(resolveDocument(seed.getDocumentKey()));

    if (background.getBenefits() == null) {
      background.setBenefits(new ArrayList<>());
    }

    if (seed.getBenefits() != null) {
      for (DndBenefitSeed benefitSeed : seed.getBenefits()) {
        if (benefitSeed == null || benefitSeed.getName() == null) {
          continue;
        }
        BackgroundBenefit benefit = background.getBenefits().stream()
            .filter(existing -> Objects.equals(existing.getName(), benefitSeed.getName()))
            .findFirst()
            .orElseGet(BackgroundBenefit::new);
        benefit.setName(benefitSeed.getName());
        benefit.setDesc(benefitSeed.getDesc());
        benefit.setType(benefitSeed.getType());
        if (!background.getBenefits().contains(benefit)) {
          background.getBenefits().add(benefit);
        }
      }
    }

    backgroundRepository.save(background);
  }

  private Document resolveDocument(String documentKey) {
    if (documentKey == null || documentKey.isBlank()) {
      return null;
    }
    return documentRepository.findByKey(documentKey).orElseGet(() -> {
      log.warn("Background seed references unknown document key '{}'", documentKey);
      return null;
    });
  }
}
