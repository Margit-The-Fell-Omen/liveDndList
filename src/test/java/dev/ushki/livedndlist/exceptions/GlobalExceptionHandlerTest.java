package dev.ushki.livedndlist.exceptions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@DisplayName("Global exception handler")
class GlobalExceptionHandlerTest {

  private final MockMvc mockMvc = MockMvcBuilders
      .standaloneSetup(new DeniedController())
      .setControllerAdvice(new GlobalExceptionHandler())
      .build();

  @Test
  @DisplayName("Maps ownership failures to HTTP 403 instead of 500")
  void mapsAccessDeniedToForbidden() throws Exception {
    mockMvc.perform(get("/denied"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.success").value(false))
        .andExpect(jsonPath("$.message").value("You don't own this character"));
  }

  @RestController
  static class DeniedController {

    @GetMapping("/denied")
    void denied() {
      throw new AccessDeniedException("You don't own this character");
    }
  }
}
