package dev.ushki.livedndlist.service.dnd;

import static org.assertj.core.api.Assertions.assertThat;

import dev.ushki.livedndlist.IntegrationTestContainers;
import dev.ushki.livedndlist.service.DndBackgroundService;
import dev.ushki.livedndlist.service.DndClassService;
import dev.ushki.livedndlist.service.DndFeatService;
import dev.ushki.livedndlist.service.DndRaceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(properties = "dnd.catalog-loader.enabled=true")
@ActiveProfiles("test")
class DndCatalogSeedIntegrationTest {

  @DynamicPropertySource
  static void registerProps(DynamicPropertyRegistry registry) {
    IntegrationTestContainers.register(registry);
  }

  @Autowired
  private DndCatalogLoader loader;
  @Autowired
  private JdbcTemplate jdbcTemplate;
  @Autowired
  private DndClassService classService;
  @Autowired
  private DndRaceService raceService;
  @Autowired
  private DndBackgroundService backgroundService;
  @Autowired
  private DndFeatService featService;

  @BeforeEach
  void loadFromEmptyDatabase() {
    jdbcTemplate.execute("""
        TRUNCATE TABLE
          features,
          feature_effects,
          feature_choices,
          dnd_class_features,
          dnd_classes,
          race_traits,
          races,
          background_benefits,
          backgrounds,
          dnd_feats,
          spells,
          documents
        RESTART IDENTITY CASCADE
        """);
    loader.load();
  }

  @Test
  void emptyDatabaseIsFullyPopulatedFromBundledJson() {
    assertThat(count("documents")).isEqualTo(9);
    assertThat(count("dnd_classes")).isEqualTo(151);
    assertThat(count("dnd_class_features")).isEqualTo(1249);
    assertThat(count("races")).isEqualTo(63);
    assertThat(count("race_traits")).isEqualTo(330);
    assertThat(count("backgrounds")).isEqualTo(58);
    assertThat(count("background_benefits")).isEqualTo(359);
    assertThat(count("dnd_feats")).isEqualTo(91);
    assertThat(count("spells")).isEqualTo(1321);
    assertThat(count("features")).isEqualTo(2988);
    assertThat(count("feature_effects")).isEqualTo(2284);
    assertThat(count("feature_choices")).isEqualTo(417);
    assertThat(jdbcTemplate.queryForObject(
        "select count(*) from features where document_id is not null", Long.class))
        .isEqualTo(1579);
  }

  @Test
  void seededCatalogIsAvailableThroughReadServices() {
    assertThat(classService.getAllClasses())
        .anyMatch(item -> item.getKey().equals("srd-2024_fighter"));
    assertThat(raceService.getAllRaces())
        .anyMatch(item -> item.getKey().equals("srd-2024_elf"));
    assertThat(backgroundService.getAllBackgrounds())
        .anyMatch(item -> item.getKey().equals("srd-2024_acolyte"));
    assertThat(featService.getAllFeats())
        .anyMatch(item -> item.getKey().equals("a5e-ag_ace-driver"));
    assertThat(jdbcTemplate.queryForObject(
        "select count(*) from spells where name = 'Fireball'", Long.class)).isEqualTo(1);
    assertThat(jdbcTemplate.queryForObject(
        "select count(*) from dnd_feats where cardinality(benefits) > 0", Long.class))
        .isEqualTo(91);
    assertThat(jdbcTemplate.queryForObject(
        "select count(*) from feature_effects", Long.class)).isGreaterThan(0);
  }

  @Test
  void seedingIsIdempotent() {
    loader.load();

    assertThat(count("dnd_classes")).isEqualTo(151);
    assertThat(count("dnd_class_features")).isEqualTo(1249);
    assertThat(count("races")).isEqualTo(63);
    assertThat(count("backgrounds")).isEqualTo(58);
    assertThat(count("dnd_feats")).isEqualTo(91);
    assertThat(count("spells")).isEqualTo(1321);
    assertThat(count("features")).isEqualTo(2988);
  }

  private long count(String table) {
    return jdbcTemplate.queryForObject("select count(*) from " + table, Long.class);
  }
}
