package dev.ushki.livedndlist.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundBenefitResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndClassResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndFeatResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndRaceResponse;
import dev.ushki.livedndlist.service.DndBackgroundService;
import dev.ushki.livedndlist.service.DndClassService;
import dev.ushki.livedndlist.service.DndFeatService;
import dev.ushki.livedndlist.service.DndRaceService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class DndCatalogControllerTest {

  @Mock
  private DndClassService classService;
  @Mock
  private DndRaceService raceService;
  @Mock
  private DndBackgroundService backgroundService;
  @Mock
  private DndFeatService featService;

  private MockMvc mockMvc;

  @BeforeEach
  void setUp() {
    mockMvc = MockMvcBuilders.standaloneSetup(new DndCatalogController(
        classService, raceService, backgroundService, featService)).build();
  }

  @Test
  void exposesClassesUnderCatalogPath() throws Exception {
    DndClassResponse response = new DndClassResponse();
    response.setKey("srd-2024_fighter");
    response.setName("Fighter");
    when(classService.getAllClasses()).thenReturn(List.of(response));

    mockMvc.perform(get("/api/v1/catalog/classes"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true))
        .andExpect(jsonPath("$.data[0].key").value("srd-2024_fighter"));
  }

  @Test
  void exposesRacesAndBackgroundsAndFeatsUnderCatalogPath() throws Exception {
    DndRaceResponse race = new DndRaceResponse();
    race.setKey("srd-2024_elf");
    DndBackgroundResponse background = new DndBackgroundResponse();
    background.setKey("srd-2024_acolyte");
    DndFeatResponse feat = DndFeatResponse.builder().key("a5e-ag_ace-driver").build();

    when(raceService.getAllRaces()).thenReturn(List.of(race));
    when(backgroundService.getAllBackgrounds()).thenReturn(List.of(background));
    when(featService.getAllFeats()).thenReturn(List.of(feat));

    mockMvc.perform(get("/api/v1/catalog/races"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].key").value("srd-2024_elf"));
    mockMvc.perform(get("/api/v1/catalog/backgrounds"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].key").value("srd-2024_acolyte"));
    mockMvc.perform(get("/api/v1/catalog/feats"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].key").value("a5e-ag_ace-driver"));
  }

  @Test
  void exposesBackgroundBenefits() throws Exception {
    when(backgroundService.getBenefitsByBackground("srd-2024_acolyte"))
        .thenReturn(List.of(new DndBackgroundBenefitResponse("Skills", "Insight, Religion",
            "skill_proficiency")));

    mockMvc.perform(get("/api/v1/catalog/backgrounds/srd-2024_acolyte/benefits"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].name").value("Skills"));
  }
}
