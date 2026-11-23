package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.dto.vtm.seed.VtmClanSeed;
import dev.ushki.livedndlist.dto.vtm.seed.VtmDisciplineSeed;
import dev.ushki.livedndlist.dto.vtm.seed.VtmFlawSeed;
import dev.ushki.livedndlist.dto.vtm.seed.VtmMeritSeed;
import dev.ushki.livedndlist.dto.vtm.seed.VtmPredatorTypeSeed;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.mockito.stubbing.Answer;

class VtmCatalogLoaderTest {

  @Mock
  private VtmDisciplineSeeder disciplineSeeder;
  @Mock
  private VtmClanSeeder clanSeeder;
  @Mock
  private VtmPredatorTypeSeeder predatorTypeSeeder;
  @Mock
  private VtmMeritSeeder meritSeeder;
  @Mock
  private VtmFlawSeeder flawSeeder;
  @Mock
  private CacheManager cacheManager;

  private VtmCatalogLoader loader;
  private List<VtmClanSeed> seededClans;
  private List<VtmDisciplineSeed> seededDisciplines;
  private List<VtmPredatorTypeSeed> seededPredatorTypes;
  private List<VtmMeritSeed> seededMerits;
  private List<VtmFlawSeed> seededFlaws;

  @BeforeEach
  void setUp() {
    MockitoAnnotations.openMocks(this);
    seededClans = new ArrayList<>();
    seededDisciplines = new ArrayList<>();
    seededPredatorTypes = new ArrayList<>();
    seededMerits = new ArrayList<>();
    seededFlaws = new ArrayList<>();
    org.mockito.Mockito.doAnswer((Answer<Void>) invocation -> {
      seededDisciplines.add(invocation.getArgument(0));
      return null;
    }).when(disciplineSeeder).seed(any(VtmDisciplineSeed.class));
    org.mockito.Mockito.doAnswer((Answer<Void>) invocation -> {
      seededClans.add(invocation.getArgument(0));
      return null;
    }).when(clanSeeder).seed(any(VtmClanSeed.class));
    org.mockito.Mockito.doAnswer((Answer<Void>) invocation -> {
      seededPredatorTypes.add(invocation.getArgument(0));
      return null;
    }).when(predatorTypeSeeder).seed(any(VtmPredatorTypeSeed.class));
    org.mockito.Mockito.doAnswer((Answer<Void>) invocation -> {
      seededMerits.add(invocation.getArgument(0));
      return null;
    }).when(meritSeeder).seed(any(VtmMeritSeed.class));
    org.mockito.Mockito.doAnswer((Answer<Void>) invocation -> {
      seededFlaws.add(invocation.getArgument(0));
      return null;
    }).when(flawSeeder).seed(any(VtmFlawSeed.class));

    loader = new VtmCatalogLoader(new ObjectMapper(), disciplineSeeder, clanSeeder,
        predatorTypeSeeder, meritSeeder, flawSeeder, cacheManager);
  }

  @Test
  void loadReadsAndSeedsAllBundledResources() {
    loader.load();

    verify(predatorTypeSeeder, times(6)).seed(any(VtmPredatorTypeSeed.class));
    verify(clanSeeder, times(7)).seed(any(VtmClanSeed.class));
    verify(disciplineSeeder, times(10)).seed(any(VtmDisciplineSeed.class));
    verify(meritSeeder, times(20)).seed(any(VtmMeritSeed.class));
    verify(flawSeeder, times(19)).seed(any(VtmFlawSeed.class));

    assertThat(seededPredatorTypes).hasSize(6);
    assertThat(seededClans).hasSize(7);
    assertThat(seededDisciplines).hasSize(10);
    assertThat(seededMerits).hasSize(20);
    assertThat(seededFlaws).hasSize(19);
  }

  @Test
  void loadSeedsAssignedDisciplineNames() {
    loader.load();

    assertThat(seededDisciplines)
        .extracting(VtmDisciplineSeed::getName)
        .contains("Potence", "Auspex", "Dominate", "Obfuscate");
    assertThat(seededClans)
        .extracting(VtmClanSeed::getName)
        .contains("Brujah", "Tremere", "Ventrue", "Nosferatu");
    assertThat(seededPredatorTypes)
        .extracting(VtmPredatorTypeSeed::getName)
        .contains("Alleycat", "Farmer", "Cleaver", "Consensualist");
    assertThat(seededMerits)
        .extracting(VtmMeritSeed::getName)
        .contains("Acute Sense", "Iron Will", "Resources", "Contacts");
    assertThat(seededFlaws)
        .extracting(VtmFlawSeed::getName)
        .contains("Bestial", "Dark Secret", "Nightmares", "Phobia");
  }

  @Test
  void loadInvalidatesCatalogCache() {
    loader.load();

    verify(cacheManager).invalidate("VtmCatalog");
  }

  @Test
  void loadSeedsPowersWithinDisciplines() {
    loader.load();

    assertThat(seededDisciplines)
        .anyMatch(d -> d.getName().equals("Potence") && d.getPowers() != null
            && d.getPowers().stream().anyMatch(p -> "Lethal Body".equals(p.getName())));
  }
}