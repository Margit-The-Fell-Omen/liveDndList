package dev.ushki.livedndlist.controller.vtm;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.dto.vtm.response.VtmClanResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmDisciplineResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmFlawResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmMeritResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmPowerResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmPredatorTypeResponse;
import dev.ushki.livedndlist.enums.DisciplineType;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.exceptions.GlobalExceptionHandler;
import dev.ushki.livedndlist.service.vtm.VtmClanCatalogService;
import dev.ushki.livedndlist.service.vtm.VtmDisciplineCatalogService;
import dev.ushki.livedndlist.service.vtm.VtmFlawCatalogService;
import dev.ushki.livedndlist.service.vtm.VtmMeritCatalogService;
import dev.ushki.livedndlist.service.vtm.VtmPredatorTypeCatalogService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

@ExtendWith(MockitoExtension.class)
@DisplayName("VTM Catalog Controller (HTTP)")
class VtmCatalogControllerTest {

  @Mock
  private VtmClanCatalogService clanCatalogService;
  @Mock
  private VtmDisciplineCatalogService disciplineCatalogService;
  @Mock
  private VtmPredatorTypeCatalogService predatorTypeCatalogService;
  @Mock
  private VtmMeritCatalogService meritCatalogService;
  @Mock
  private VtmFlawCatalogService flawCatalogService;

  private MockMvc mockMvc;

  @BeforeEach
  void setUp() {
    LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
    validator.afterPropertiesSet();
    VtmCatalogController controller =
        new VtmCatalogController(clanCatalogService, disciplineCatalogService,
            predatorTypeCatalogService, meritCatalogService, flawCatalogService);
    mockMvc = MockMvcBuilders.standaloneSetup(controller)
        .setControllerAdvice(new GlobalExceptionHandler())
        .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
        .setValidator(validator)
        .build();
  }

  @Test
  @DisplayName("GET /clans wraps the catalog in API response")
  void listClans() throws Exception {
    when(clanCatalogService.listClans()).thenReturn(List.of(
        VtmClanResponse.builder().id(1L).name("Brujah").curse("Frenzy").build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/clans"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true))
        .andExpect(jsonPath("$.data[0].name").value("Brujah"))
        .andExpect(jsonPath("$.data[0].curse").value("Frenzy"));

    verify(clanCatalogService).listClans();
  }

  @Test
  @DisplayName("GET /disciplines forwards the discipline type filter")
  void listDisciplinesWithType() throws Exception {
    when(disciplineCatalogService.listDisciplines(DisciplineType.PHYSICAL)).thenReturn(List.of(
        VtmDisciplineResponse.builder().id(2L).name("Potence")
            .disciplineType(DisciplineType.PHYSICAL).build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/disciplines").param("type", "PHYSICAL"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Potence"))
        .andExpect(jsonPath("$.data[0].disciplineType").value("PHYSICAL"));

    verify(disciplineCatalogService).listDisciplines(DisciplineType.PHYSICAL);
  }

  @Test
  @DisplayName("GET /disciplines without a type lists all")
  void listDisciplinesWithoutType() throws Exception {
    when(disciplineCatalogService.listDisciplines(null)).thenReturn(List.of(
        VtmDisciplineResponse.builder().id(1L).name("Auspex").build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/disciplines"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Auspex"));

    verify(disciplineCatalogService).listDisciplines(null);
  }

  @Test
  @DisplayName("GET /powers forwards discipline and level filters")
  void listPowers() throws Exception {
    when(disciplineCatalogService.listPowers(3L, 2)).thenReturn(List.of(
        VtmPowerResponse.builder().id(9L).name("Mesmerize").level(2).disciplineId(3L).build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/powers")
            .param("disciplineId", "3").param("level", "2"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Mesmerize"))
        .andExpect(jsonPath("$.data[0].level").value(2));

    verify(disciplineCatalogService).listPowers(eq(3L), eq(2));
  }

  @Test
  @DisplayName("GET /predator-types wraps the catalog")
  void listPredatorTypes() throws Exception {
    when(predatorTypeCatalogService.listPredatorTypes()).thenReturn(List.of(
        VtmPredatorTypeResponse.builder().id(1L).name("Alleycat").build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/predator-types"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Alleycat"));

    verify(predatorTypeCatalogService).listPredatorTypes();
  }

  @Test
  @DisplayName("GET /merits without a category lists all")
  void listMeritsWithoutCategory() throws Exception {
    when(meritCatalogService.listMerits(null)).thenReturn(List.of(
        VtmMeritResponse.builder().id(1L).name("Acute Sense")
            .category(TraitCategory.PHYSICAL).points(1).build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/merits"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Acute Sense"))
        .andExpect(jsonPath("$.data[0].category").value("PHYSICAL"))
        .andExpect(jsonPath("$.data[0].points").value(1));

    verify(meritCatalogService).listMerits(null);
  }

  @Test
  @DisplayName("GET /merits forwards the category filter")
  void listMeritsWithCategory() throws Exception {
    when(meritCatalogService.listMerits(TraitCategory.SOCIAL)).thenReturn(List.of(
        VtmMeritResponse.builder().id(2L).name("Resources")
            .category(TraitCategory.SOCIAL).points(3).build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/merits").param("category", "SOCIAL"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Resources"))
        .andExpect(jsonPath("$.data[0].category").value("SOCIAL"));

    verify(meritCatalogService).listMerits(TraitCategory.SOCIAL);
  }

  @Test
  @DisplayName("GET /flaws without a category lists all")
  void listFlawsWithoutCategory() throws Exception {
    when(flawCatalogService.listFlaws(null)).thenReturn(List.of(
        VtmFlawResponse.builder().id(1L).name("Bestial")
            .category(TraitCategory.PHYSICAL).points(2).build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/flaws"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Bestial"))
        .andExpect(jsonPath("$.data[0].category").value("PHYSICAL"));

    verify(flawCatalogService).listFlaws(null);
  }

  @Test
  @DisplayName("GET /flaws forwards the category filter")
  void listFlawsWithCategory() throws Exception {
    when(flawCatalogService.listFlaws(TraitCategory.MENTAL)).thenReturn(List.of(
        VtmFlawResponse.builder().id(3L).name("Nightmares")
            .category(TraitCategory.MENTAL).points(1).build()));

    mockMvc.perform(get("/api/v1/vtm/catalog/flaws").param("category", "MENTAL"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Nightmares"))
        .andExpect(jsonPath("$.data[0].category").value("MENTAL"));

    verify(flawCatalogService).listFlaws(TraitCategory.MENTAL);
  }
}