package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.dto.dnd.seed.DndFeatSeed;
import dev.ushki.livedndlist.entity.dndCharacter.DndFeat;
import dev.ushki.livedndlist.entity.dndCharacter.document.Document;
import dev.ushki.livedndlist.repository.DndFeatRepository;
import dev.ushki.livedndlist.repository.DocumentRepository;
import java.util.ArrayList;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a feat from a local JSON file.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DndFeatSeeder {

  private final DndFeatRepository featRepository;
  private final DocumentRepository documentRepository;

  @Transactional
  public void seed(DndFeatSeed seed) {
    if (seed == null || seed.getKey() == null || seed.getKey().isBlank()) {
      return;
    }

    DndFeat feat = featRepository.findByKey(seed.getKey()).orElseGet(DndFeat::new);
    feat.setKey(seed.getKey());
    feat.setName(seed.getName());
    feat.setDesc(seed.getDesc());
    feat.setType(seed.getType());
    feat.setHasPrerequisite(seed.isHasPrerequisite());
    feat.setPrerequisite(seed.getPrerequisite());
    feat.setBenefits(seed.getBenefits() == null ? new ArrayList<>()
        : new ArrayList<>(seed.getBenefits()));
    feat.setDocument(resolveDocument(seed.getDocumentKey()));
    featRepository.save(feat);
  }

  private Document resolveDocument(String documentKey) {
    if (documentKey == null || documentKey.isBlank()) {
      return null;
    }
    return documentRepository.findByKey(documentKey).orElseGet(() -> {
      log.warn("Feat seed references unknown document key '{}'", documentKey);
      return null;
    });
  }
}
