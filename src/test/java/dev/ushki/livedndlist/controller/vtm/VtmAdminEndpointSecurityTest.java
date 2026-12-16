package dev.ushki.livedndlist.controller.vtm;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.config.SecurityConfig;
import dev.ushki.livedndlist.security.jwt.JwtAuthenticationEntryPoint;
import dev.ushki.livedndlist.security.jwt.JwtAuthenticationFilter;
import dev.ushki.livedndlist.security.jwt.JwtTokenProvider;
import dev.ushki.livedndlist.service.TokenBlacklistService;
import dev.ushki.livedndlist.service.vtm.admin.VtmAdminDatabaseService;
import dev.ushki.livedndlist.service.vtm.admin.VtmAdminExportService;
import dev.ushki.livedndlist.service.vtm.admin.VtmAdminQueryService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(VtmAdminController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtAuthenticationEntryPoint.class})
@DisplayName("VTM admin endpoint security")
class VtmAdminEndpointSecurityTest {

  @Autowired
  private MockMvc mockMvc;

  @MockitoBean
  private VtmAdminDatabaseService databaseService;

  @MockitoBean
  private VtmAdminQueryService queryService;

  @MockitoBean
  private VtmAdminExportService exportService;

  @MockitoBean
  private JwtTokenProvider jwtTokenProvider;

  @MockitoBean
  private UserDetailsService userDetailsService;

  @MockitoBean
  private TokenBlacklistService tokenBlacklistService;

  @Test
  @DisplayName("Anonymous callers cannot access the VTM database utility")
  void anonymousCannotAccessUtility() throws Exception {
    mockMvc.perform(get("/api/v1/vtm/admin/tables"))
        .andExpect(status().isUnauthorized());

    verifyNoInteractions(databaseService);
  }

  @Test
  @DisplayName("Regular users can access the VTM database utility")
  void regularUserCanAccessUtility() throws Exception {
    when(databaseService.listTables()).thenReturn(List.of());

    mockMvc.perform(get("/api/v1/vtm/admin/tables").with(user("alice").roles("USER")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));
  }
}
