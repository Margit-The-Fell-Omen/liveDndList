package dev.ushki.livedndlist.controller.vtm;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.dto.response.PageResponse;
import dev.ushki.livedndlist.dto.vtm.request.MortalMaskRequest;
import dev.ushki.livedndlist.dto.vtm.request.VtmCharacterRequest;
import dev.ushki.livedndlist.dto.vtm.request.VtmDisciplineAssignmentRequest;
import dev.ushki.livedndlist.dto.vtm.request.VtmDotsUpdateRequest;
import dev.ushki.livedndlist.dto.vtm.response.MortalMaskResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmCharacterResponse;
import dev.ushki.livedndlist.exceptions.GlobalExceptionHandler;
import dev.ushki.livedndlist.service.vtm.VtmCharacterService;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableHandlerMethodArgumentResolver;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

@ExtendWith(MockitoExtension.class)
@DisplayName("VTM Character Controller (HTTP)")
class VtmCharacterControllerTest {

  private static final String BASE = "/api/v1/vtm/chronicles/5/characters";

  @Mock
  private VtmCharacterService characterService;

  private MockMvc mockMvc;

  @BeforeEach
  void setUp() {
    LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
    validator.afterPropertiesSet();
    mockMvc = MockMvcBuilders.standaloneSetup(new VtmCharacterController(characterService))
        .setControllerAdvice(new GlobalExceptionHandler())
        .setCustomArgumentResolvers(
            new AuthenticationPrincipalArgumentResolver(),
            new PageableHandlerMethodArgumentResolver())
        .setValidator(validator)
        .build();

    UserDetails user = User.withUsername("alice").password("x").roles("USER").build();
    SecurityContextHolder.getContext().setAuthentication(
        new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
  }

  @AfterEach
  void tearDown() {
    SecurityContextHolder.clearContext();
  }

  private VtmCharacterResponse characterResponse(Long id, String name) {
    return VtmCharacterResponse.builder()
        .id(id).chronicleId(5L).name(name).clanName("Brujah").predatorTypeName("Alleycat")
        .disciplines(List.of()).build();
  }

  @Test
  @DisplayName("POST creates a character in the chronicle")
  void create() throws Exception {
    when(characterService.create(eq(5L), any(VtmCharacterRequest.class), eq("alice")))
        .thenReturn(characterResponse(10L, "Anna"));

    mockMvc.perform(post(BASE)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"clanId\":1,\"predatorTypeId\":2,\"name\":\"Anna\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.id").value(10))
        .andExpect(jsonPath("$.data.name").value("Anna"));

    verify(characterService).create(eq(5L), any(VtmCharacterRequest.class), eq("alice"));
  }

  @Test
  @DisplayName("POST rejects a missing character name")
  void createRejectsMissingName() throws Exception {
    mockMvc.perform(post(BASE)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"clanId\":1,\"predatorTypeId\":2}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.data.name").value("Character name is required"));
  }

  @Test
  @DisplayName("POST rejects a missing clan")
  void createRejectsMissingClan() throws Exception {
    mockMvc.perform(post(BASE)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"predatorTypeId\":2,\"name\":\"Anna\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.data.clanId").value("Clan is required"));
  }

  @Test
  @DisplayName("GET lists characters of the chronicle")
  void list() throws Exception {
    PageResponse<VtmCharacterResponse> page = PageResponse.<VtmCharacterResponse>builder()
        .content(List.of(characterResponse(10L, "Anna")))
        .totalElements(1)
        .build();
    when(characterService.listByChronicle(eq(5L), eq("alice"), any(Pageable.class)))
        .thenReturn(page);

    mockMvc.perform(get(BASE))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.content[0].name").value("Anna"))
        .andExpect(jsonPath("$.data.totalElements").value(1));
  }

  @Test
  @DisplayName("GET /{characterId} returns a character")
  void getById() throws Exception {
    when(characterService.getById(10L, "alice")).thenReturn(characterResponse(10L, "Anna"));

    mockMvc.perform(get(BASE + "/10"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.name").value("Anna"))
        .andExpect(jsonPath("$.data.clanName").value("Brujah"));
  }

  @Test
  @DisplayName("PUT updates a character")
  void update() throws Exception {
    when(characterService.update(eq(10L), any(VtmCharacterRequest.class), eq("alice")))
        .thenReturn(characterResponse(10L, "Anna Livia"));

    mockMvc.perform(put(BASE + "/10")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"clanId\":1,\"predatorTypeId\":2,\"name\":\"Anna Livia\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.name").value("Anna Livia"));
  }

  @Test
  @DisplayName("DELETE removes a character")
  void deleteCharacter() throws Exception {
    mockMvc.perform(delete(BASE + "/10"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));

    verify(characterService).delete(10L, "alice");
  }

  @Test
  @DisplayName("POST teaches a discipline")
  void assignDiscipline() throws Exception {
    when(characterService.assignDiscipline(eq(10L), any(VtmDisciplineAssignmentRequest.class),
        eq("alice"))).thenReturn(characterResponse(10L, "Anna"));

    mockMvc.perform(post(BASE + "/10/disciplines")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"disciplineId\":3,\"dots\":2}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));

    verify(characterService).assignDiscipline(eq(10L),
        any(VtmDisciplineAssignmentRequest.class), eq("alice"));
  }

  @Test
  @DisplayName("POST rejects discipline dots above 5")
  void assignDisciplineRejectsInvalidDots() throws Exception {
    mockMvc.perform(post(BASE + "/10/disciplines")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"disciplineId\":3,\"dots\":6}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.data.dots").value("Dots must be at most 5"));
  }

  @Test
  @DisplayName("PUT updates discipline dots")
  void updateDots() throws Exception {
    when(characterService.updateDots(eq(10L), eq(3L), any(VtmDotsUpdateRequest.class),
        eq("alice"))).thenReturn(characterResponse(10L, "Anna"));

    mockMvc.perform(put(BASE + "/10/disciplines/3/dots")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"dots\":4}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));

    verify(characterService).updateDots(eq(10L), eq(3L),
        any(VtmDotsUpdateRequest.class), eq("alice"));
  }

  @Test
  @DisplayName("PUT rejects discipline dots below 1")
  void updateDotsRejectsInvalidDots() throws Exception {
    mockMvc.perform(put(BASE + "/10/disciplines/3/dots")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"dots\":0}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.data.dots").value("Dots must be at least 1"));
  }

  @Test
  @DisplayName("DELETE removes a learned discipline")
  void removeDiscipline() throws Exception {
    mockMvc.perform(delete(BASE + "/10/disciplines/3"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));

    verify(characterService).removeDiscipline(10L, 3L, "alice");
  }

  @Test
  @DisplayName("GET returns the character's mortal mask")
  void getMask() throws Exception {
    when(characterService.getMask(10L, "alice")).thenReturn(
        MortalMaskResponse.builder().id(1L).mortalName("John Doe").build());

    mockMvc.perform(get(BASE + "/10/mask"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.mortalName").value("John Doe"));
  }

  @Test
  @DisplayName("PUT creates or updates the mortal mask")
  void saveMask() throws Exception {
    when(characterService.saveMask(eq(10L), any(MortalMaskRequest.class), eq("alice")))
        .thenReturn(MortalMaskResponse.builder().id(1L).mortalName("John Doe").build());

    mockMvc.perform(put(BASE + "/10/mask")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"mortalName\":\"John Doe\",\"occupation\":\"Cab driver\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.mortalName").value("John Doe"));

    verify(characterService).saveMask(eq(10L), any(MortalMaskRequest.class), eq("alice"));
  }

  @Test
  @DisplayName("PUT rejects a mask without a mortal name")
  void saveMaskRejectsMissingName() throws Exception {
    mockMvc.perform(put(BASE + "/10/mask")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"occupation\":\"Cab driver\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.data.mortalName").value("Mortal name is required"));
  }

  @Test
  @DisplayName("DELETE removes the mortal mask")
  void deleteMask() throws Exception {
    mockMvc.perform(delete(BASE + "/10/mask"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));

    verify(characterService).deleteMask(10L, "alice");
  }
}