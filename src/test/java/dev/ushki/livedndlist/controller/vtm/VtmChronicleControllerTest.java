package dev.ushki.livedndlist.controller.vtm;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.dto.response.PageResponse;
import dev.ushki.livedndlist.dto.vtm.request.ChronicleRequest;
import dev.ushki.livedndlist.dto.vtm.request.ChronicleStatusRequest;
import dev.ushki.livedndlist.dto.vtm.response.ChronicleResponse;
import dev.ushki.livedndlist.dto.vtm.response.ChronicleSummaryResponse;
import dev.ushki.livedndlist.enums.ChronicleStatus;
import dev.ushki.livedndlist.exceptions.GlobalExceptionHandler;
import dev.ushki.livedndlist.service.vtm.VtmChronicleService;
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
@DisplayName("VTM Chronicle Controller (HTTP)")
class VtmChronicleControllerTest {

  private static final String BASE = "/api/v1/vtm/chronicles";

  @Mock
  private VtmChronicleService chronicleService;

  private MockMvc mockMvc;

  @BeforeEach
  void setUp() {
    LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
    validator.afterPropertiesSet();
    mockMvc = MockMvcBuilders.standaloneSetup(new VtmChronicleController(chronicleService))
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

  private ChronicleResponse response(Long id, String title, ChronicleStatus status) {
    return ChronicleResponse.builder()
        .id(id).playerUsername("alice").title(title).status(status).characterCount(0L).build();
  }

  @Test
  @DisplayName("POST creates a chronicle for the authenticated user")
  void create() throws Exception {
    when(chronicleService.create(any(ChronicleRequest.class), eq("alice")))
        .thenReturn(response(5L, "Night over Chicago", ChronicleStatus.ACTIVE));

    mockMvc.perform(post(BASE)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"Night over Chicago\",\"setting\":\"Chicago\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true))
        .andExpect(jsonPath("$.data.id").value(5))
        .andExpect(jsonPath("$.data.title").value("Night over Chicago"));

    verify(chronicleService).create(any(ChronicleRequest.class), eq("alice"));
  }

  @Test
  @DisplayName("POST rejects a blank title with 400 and validation details")
  void createRejectsBlankTitle() throws Exception {
    mockMvc.perform(post(BASE)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"  \"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.success").value(false))
        .andExpect(jsonPath("$.data.title").value("Chronicle title is required"));
  }

  @Test
  @DisplayName("GET lists the authenticated user's chronicles")
  void list() throws Exception {
    PageResponse<ChronicleSummaryResponse> page = PageResponse
        .<ChronicleSummaryResponse>builder()
        .content(List.of(ChronicleSummaryResponse.builder().id(5L).title("Night").build()))
        .totalElements(1)
        .build();
    when(chronicleService.getAllByPlayer(eq("alice"), any(Pageable.class))).thenReturn(page);

    mockMvc.perform(get(BASE))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.content[0].title").value("Night"))
        .andExpect(jsonPath("$.data.totalElements").value(1));

    verify(chronicleService).getAllByPlayer(eq("alice"), any(Pageable.class));
  }

  @Test
  @DisplayName("GET /{id} returns a chronicle")
  void getById() throws Exception {
    when(chronicleService.getById(5L, "alice"))
        .thenReturn(response(5L, "Night", ChronicleStatus.ACTIVE));

    mockMvc.perform(get(BASE + "/5"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.id").value(5))
        .andExpect(jsonPath("$.data.title").value("Night"));
  }

  @Test
  @DisplayName("PUT updates a chronicle")
  void update() throws Exception {
    when(chronicleService.update(eq(5L), any(ChronicleRequest.class), eq("alice")))
        .thenReturn(response(5L, "Renamed", ChronicleStatus.ACTIVE));

    mockMvc.perform(put(BASE + "/5")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"Renamed\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.title").value("Renamed"));

    verify(chronicleService).update(eq(5L), any(ChronicleRequest.class), eq("alice"));
  }

  @Test
  @DisplayName("PATCH /{id}/status changes the status")
  void updateStatus() throws Exception {
    when(chronicleService.updateStatus(eq(5L), any(ChronicleStatusRequest.class), eq("alice")))
        .thenReturn(response(5L, "Night", ChronicleStatus.ARCHIVED));

    mockMvc.perform(patch(BASE + "/5/status")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"ARCHIVED\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("ARCHIVED"));
  }

  @Test
  @DisplayName("PATCH /{id}/status rejects a missing status")
  void updateStatusRejectsMissingStatus() throws Exception {
    mockMvc.perform(patch(BASE + "/5/status")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.data.status").value("Status is required"));
  }

  @Test
  @DisplayName("DELETE removes a chronicle")
  void deleteChronicle() throws Exception {
    mockMvc.perform(delete(BASE + "/5"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));

    verify(chronicleService).delete(5L, "alice");
  }
}