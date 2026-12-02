package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.dto.dnd.seed.DndRaceSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndTraitSeed;
import dev.ushki.livedndlist.entity.dndCharacter.document.Document;
import dev.ushki.livedndlist.entity.dndCharacter.race.Race;
import dev.ushki.livedndlist.entity.dndCharacter.race.RaceTrait;
import dev.ushki.livedndlist.repository.DocumentRepository;
import dev.ushki.livedndlist.repository.RaceRepository;
import java.util.ArrayList;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a race and its traits from a local JSON file.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DndRaceSeeder {

  private final RaceRepository raceRepository;
  private final DocumentRepository documentRepository;

  @Transactional
  public void seed(DndRaceSeed seed) {
    if (seed == null || seed.getKey() == null || seed.getKey().isBlank()) {
      return;
    }

    Race race = raceRepository.findByKey(seed.getKey())
        .orElseGet(() -> Race.builder().traits(new ArrayList<>()).build());

    race.setKey(seed.getKey());
    race.setName(seed.getName());
    race.setDescription(seed.getDesc());
    race.setSubspecies(seed.isSubspecies());
    race.setParentRaceKey(seed.getParentRaceKey());
    race.setDocument(resolveDocument(seed.getDocumentKey()));

    if (seed.getSubracesOfThis() != null) {
      race.setSubracesOfThis(new ArrayList<>(seed.getSubracesOfThis()));
    }

    if (race.getTraits() == null) {
      race.setTraits(new ArrayList<>());
    }

    if (seed.getTraits() != null) {
      for (DndTraitSeed traitSeed : seed.getTraits()) {
        if (traitSeed == null || traitSeed.getName() == null) {
          continue;
        }
        RaceTrait trait = race.getTraits().stream()
            .filter(existing -> Objects.equals(existing.getName(), traitSeed.getName()))
            .findFirst()
            .orElseGet(RaceTrait::new);
        trait.setName(traitSeed.getName());
        trait.setDescription(traitSeed.getDesc());
        trait.setType(traitSeed.getType());
        trait.setTraitOrder(traitSeed.getOrder());
        trait.setRace(race);
        if (!race.getTraits().contains(trait)) {
          race.getTraits().add(trait);
        }
      }
    }

    raceRepository.save(race);
  }

  private Document resolveDocument(String documentKey) {
    if (documentKey == null || documentKey.isBlank()) {
      return null;
    }
    return documentRepository.findByKey(documentKey).orElseGet(() -> {
      log.warn("Race seed references unknown document key '{}'", documentKey);
      return null;
    });
  }
}
