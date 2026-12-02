package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.dto.dnd.seed.DndClassFeatureSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndClassSeed;
import dev.ushki.livedndlist.entity.dndCharacter.document.Document;
import dev.ushki.livedndlist.entity.dndCharacter.dndClass.DndClass;
import dev.ushki.livedndlist.entity.dndCharacter.dndClass.DndClassFeature;
import dev.ushki.livedndlist.entity.dndCharacter.dndClass.DndClassTableData;
import dev.ushki.livedndlist.entity.dndCharacter.dndClass.GainedAt;
import dev.ushki.livedndlist.repository.DndClassFeatureRepository;
import dev.ushki.livedndlist.repository.DndClassRepository;
import dev.ushki.livedndlist.repository.DocumentRepository;
import java.util.ArrayList;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a class and its class feature rows from a local JSON file.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DndClassSeeder {

  private final DndClassRepository classRepository;
  private final DndClassFeatureRepository featureRepository;
  private final DocumentRepository documentRepository;

  @Transactional
  public void seed(DndClassSeed seed) {
    if (seed == null || seed.getKey() == null || seed.getKey().isBlank()) {
      return;
    }

    DndClass dndClass = classRepository.findByKey(seed.getKey())
        .orElseGet(() -> DndClass.builder().features(new ArrayList<>()).build());

    dndClass.setKey(seed.getKey());
    dndClass.setName(seed.getName());
    dndClass.setDescription(seed.getDesc());
    dndClass.setHitDice(seed.getHitDice());
    dndClass.setHitDiceName(seed.getHitDiceName());
    dndClass.setHitPointsOn1stLevel(seed.getHitPointsOn1stLevel());
    dndClass.setHitPointsOnHigherLevels(seed.getHitPointsOnHigherLevels());
    dndClass.setSavingThrows(seed.getSavingThrows() == null ? new ArrayList<>()
        : new ArrayList<>(seed.getSavingThrows()));
    dndClass.setParentDndClassKey(seed.getParentClassKey());
    dndClass.setParentDndClassName(seed.getParentClassName());
    dndClass.setDocument(resolveDocument(seed.getDocumentKey()));

    if (dndClass.getFeatures() == null) {
      dndClass.setFeatures(new ArrayList<>());
    }

    if (seed.getFeatures() != null) {
      for (DndClassFeatureSeed featureSeed : seed.getFeatures()) {
        if (featureSeed == null || featureSeed.getKey() == null) {
          continue;
        }
        DndClassFeature feature = featureRepository.findByKey(featureSeed.getKey())
            .orElseGet(DndClassFeature::new);
        applyFeature(feature, featureSeed);
        feature.setDndClass(dndClass);
        boolean alreadyLinked = dndClass.getFeatures().stream()
            .anyMatch(existing -> Objects.equals(existing.getKey(), feature.getKey()));
        if (!alreadyLinked) {
          dndClass.getFeatures().add(feature);
        }
      }
    }

    classRepository.save(dndClass);
  }

  private void applyFeature(DndClassFeature feature, DndClassFeatureSeed seed) {
    feature.setKey(seed.getKey());
    feature.setName(seed.getName());
    feature.setDescription(seed.getDesc());
    feature.setFeatureType(seed.getFeatureType());
    feature.setGainedAt(seed.getGainedAt() == null ? new ArrayList<>()
        : new ArrayList<>(seed.getGainedAt().stream()
            .map(g -> new GainedAt(g.getLevel(), g.getDetail()))
            .toList()));
    feature.setDataForClassTable(seed.getDataForClassTable() == null ? new ArrayList<>()
        : new ArrayList<>(seed.getDataForClassTable().stream()
            .map(d -> new DndClassTableData(d.getLevel(), d.getColumnValue()))
            .toList()));
  }

  private Document resolveDocument(String documentKey) {
    if (documentKey == null || documentKey.isBlank()) {
      return null;
    }
    return documentRepository.findByKey(documentKey).orElseGet(() -> {
      log.warn("Class seed references unknown document key '{}'", documentKey);
      return null;
    });
  }
}
