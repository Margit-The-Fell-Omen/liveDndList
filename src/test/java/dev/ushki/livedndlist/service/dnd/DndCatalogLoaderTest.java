package dev.ushki.livedndlist.service.dnd;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.dto.dnd.seed.DndBackgroundSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndClassSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndDocumentSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndFeatSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndRaceSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndSpellSeed;
import dev.ushki.livedndlist.service.features.FeatureCatalogService;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.mockito.stubbing.Answer;
import org.springframework.core.io.Resource;

class DndCatalogLoaderTest {

  @Mock
  private DndDocumentSeeder documentSeeder;
  @Mock
  private DndClassSeeder classSeeder;
  @Mock
  private DndRaceSeeder raceSeeder;
  @Mock
  private DndBackgroundSeeder backgroundSeeder;
  @Mock
  private DndFeatSeeder featSeeder;
  @Mock
  private DndSpellSeeder spellSeeder;
  @Mock
  private DndFeatureSeeder featureSeeder;
  @Mock
  private CacheManager cacheManager;
  @Mock
  private FeatureCatalogService featureCatalogService;

  private DndCatalogLoader loader;
  private final List<DndDocumentSeed> documents = new ArrayList<>();
  private final List<DndClassSeed> classes = new ArrayList<>();
  private final List<DndRaceSeed> races = new ArrayList<>();
  private final List<DndBackgroundSeed> backgrounds = new ArrayList<>();
  private final List<DndFeatSeed> feats = new ArrayList<>();
  private final List<DndSpellSeed> spells = new ArrayList<>();

  @BeforeEach
  void setUp() {
    MockitoAnnotations.openMocks(this);
    doAnswer((Answer<Void>) invocation -> {
      documents.add(invocation.getArgument(0));
      return null;
    }).when(documentSeeder).seed(any(DndDocumentSeed.class));
    doAnswer((Answer<Void>) invocation -> {
      classes.add(invocation.getArgument(0));
      return null;
    }).when(classSeeder).seed(any(DndClassSeed.class));
    doAnswer((Answer<Void>) invocation -> {
      races.add(invocation.getArgument(0));
      return null;
    }).when(raceSeeder).seed(any(DndRaceSeed.class));
    doAnswer((Answer<Void>) invocation -> {
      backgrounds.add(invocation.getArgument(0));
      return null;
    }).when(backgroundSeeder).seed(any(DndBackgroundSeed.class));
    doAnswer((Answer<Void>) invocation -> {
      feats.add(invocation.getArgument(0));
      return null;
    }).when(featSeeder).seed(any(DndFeatSeed.class));
    doAnswer((Answer<Void>) invocation -> {
      spells.add(invocation.getArgument(0));
      return null;
    }).when(spellSeeder).seed(any(DndSpellSeed.class));

    loader = new DndCatalogLoader(new ObjectMapper(), documentSeeder, classSeeder, raceSeeder,
        backgroundSeeder, featSeeder, spellSeeder, featureSeeder, cacheManager,
        featureCatalogService);
  }

  @Test
  void loadReadsAndSeedsAllBundledCatalogResources() throws Exception {
    loader.load();

    assertThat(documents).hasSize(9);
    assertThat(classes).hasSize(151);
    assertThat(races).hasSize(63);
    assertThat(backgrounds).hasSize(58);
    assertThat(feats).hasSize(91);
    assertThat(spells).hasSize(1321);
    verify(featureSeeder, times(406)).seed(any(Resource.class));
    verify(cacheManager).invalidate("Spells");
    verify(featureCatalogService).invalidateCache();
  }

  @Test
  void loadSeedsStableCatalogIdentifiers() throws Exception {
    loader.load();

    assertThat(classes)
        .extracting(DndClassSeed::getKey)
        .contains("srd-2024_fighter", "srd_fighter", "a5e_marshal");
    assertThat(races)
        .extracting(DndRaceSeed::getKey)
        .contains("srd-2024_elf", "srd_elf", "srd_halfling");
    assertThat(backgrounds)
        .extracting(DndBackgroundSeed::getKey)
        .contains("srd-2024_acolyte", "a5e-ag_acolyte");
    assertThat(feats)
        .extracting(DndFeatSeed::getKey)
        .contains("a5e-ag_ace-driver");
    assertThat(spells)
        .extracting(DndSpellSeed::getName)
        .contains("Fireball");
  }
}
