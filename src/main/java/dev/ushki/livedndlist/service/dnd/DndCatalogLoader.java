package dev.ushki.livedndlist.service.dnd;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.dto.dnd.seed.DndBackgroundSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndClassSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndDocumentSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndFeatSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndRaceSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndSpellSeed;
import dev.ushki.livedndlist.service.features.FeatureCatalogService;
import java.io.IOException;
import java.io.InputStream;
import java.util.function.Consumer;
import java.util.function.Function;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;

/**
 * Scans the bundled D&D catalog from {@code classpath:dnd/**&#47;*.json} on startup.
 *
 * <p>Documents are seeded first because every other catalog type references them.
 * Classes, races, backgrounds and feats are seeded before spells; features are seeded
 * last so their optional document references can be resolved.</p>
 */
@Component
@RequiredArgsConstructor
@Slf4j
@Order(0)
@ConditionalOnProperty(
    name = "dnd.catalog-loader.enabled",
    havingValue = "true",
    matchIfMissing = true
)
public class DndCatalogLoader implements ApplicationRunner {

  private static final String DOCUMENTS_PATTERN = "classpath:dnd/documents.json";
  private static final String CLASSES_PATTERN = "classpath:dnd/classes/**/*.json";
  private static final String RACES_PATTERN = "classpath:dnd/races/**/*.json";
  private static final String BACKGROUNDS_PATTERN = "classpath:dnd/backgrounds/**/*.json";
  private static final String FEATS_PATTERN = "classpath:dnd/feats/**/*.json";
  private static final String SPELLS_PATTERN = "classpath:dnd/spells.json";
  private static final String FEATURES_PATTERN = "classpath:dnd/features/**/*.json";

  private final ObjectMapper objectMapper;
  private final DndDocumentSeeder documentSeeder;
  private final DndClassSeeder classSeeder;
  private final DndRaceSeeder raceSeeder;
  private final DndBackgroundSeeder backgroundSeeder;
  private final DndFeatSeeder featSeeder;
  private final DndSpellSeeder spellSeeder;
  private final DndFeatureSeeder featureSeeder;
  private final CacheManager cacheManager;
  private final FeatureCatalogService featureCatalogService;

  @Override
  public void run(ApplicationArguments args) {
    load();
  }

  public void load() {
    PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();

    int documents = seedArrayFrom(
        resource -> readList(resource, DndDocumentSeed[].class),
        DOCUMENTS_PATTERN, resolver, "document", documentSeeder::seed);
    int classes = seedFrom(
        resource -> read(resource, DndClassSeed.class),
        CLASSES_PATTERN, resolver, "class", classSeeder::seed);
    int races = seedFrom(
        resource -> read(resource, DndRaceSeed.class),
        RACES_PATTERN, resolver, "race", raceSeeder::seed);
    int backgrounds = seedFrom(
        resource -> read(resource, DndBackgroundSeed.class),
        BACKGROUNDS_PATTERN, resolver, "background", backgroundSeeder::seed);
    int feats = seedFrom(
        resource -> read(resource, DndFeatSeed.class),
        FEATS_PATTERN, resolver, "feat", featSeeder::seed);
    int spells = seedArrayFrom(
        resource -> readList(resource, DndSpellSeed[].class),
        SPELLS_PATTERN, resolver, "spell", spellSeeder::seed);
    int features = seedFeatures(resolver);

    cacheManager.invalidate("Spells");
    featureCatalogService.invalidateCache();
    log.info("D&D catalog seed applied: {} documents, {} classes, {} races, {} backgrounds, "
            + "{} feats, {} spells, {} feature files",
        documents, classes, races, backgrounds, feats, spells, features);
  }

  private int seedFeatures(PathMatchingResourcePatternResolver resolver) {
    try {
      Resource[] resources = resolver.getResources(FEATURES_PATTERN);
      int count = 0;
      for (Resource resource : resources) {
        try {
          featureSeeder.seed(resource);
          count++;
        } catch (Exception e) {
          log.error("Failed to seed D&D feature file {}: {}", resource.getFilename(),
              e, e);
        }
      }
      return count;
    } catch (IOException e) {
      log.error("Failed to scan D&D feature files: {}", e, e);
      return 0;
    }
  }

  private <T> int seedArrayFrom(
      Function<Resource, T[]> reader,
      String pattern,
      PathMatchingResourcePatternResolver resolver,
      String label,
      Consumer<T> seeder) {
    try {
      Resource[] resources = resolver.getResources(pattern);
      int count = 0;
      for (Resource resource : resources) {
        try {
          for (T seed : reader.apply(resource)) {
            seeder.accept(seed);
            count++;
          }
        } catch (Exception e) {
          log.error("Failed to seed D&D {} from {}: {}", label, resource.getFilename(),
              e, e);
        }
      }
      return count;
    } catch (IOException e) {
      log.error("Failed to scan D&D {} files: {}", label, e, e);
      return 0;
    }
  }

  private <T> int seedFrom(
      Function<Resource, T> reader,
      String pattern,
      PathMatchingResourcePatternResolver resolver,
      String label,
      Consumer<T> seeder) {
    try {
      Resource[] resources = resolver.getResources(pattern);
      for (Resource resource : resources) {
        try {
          seeder.accept(reader.apply(resource));
        } catch (Exception e) {
          log.error("Failed to seed D&D {} from {}: {}", label, resource.getFilename(),
              e, e);
        }
      }
      return resources.length;
    } catch (IOException e) {
      log.error("Failed to scan D&D {} files: {}", label, e, e);
      return 0;
    }
  }

  private <T> T read(Resource resource, Class<T> type) {
    try (InputStream in = resource.getInputStream()) {
      return objectMapper.readValue(in, type);
    } catch (IOException e) {
      throw new IllegalStateException("Failed to read " + resource.getFilename(), e);
    }
  }

  private <T> T[] readList(Resource resource, Class<T[]> type) {
    try (InputStream in = resource.getInputStream()) {
      return objectMapper.readValue(in, type);
    } catch (IOException e) {
      throw new IllegalStateException("Failed to read " + resource.getFilename(), e);
    }
  }
}
