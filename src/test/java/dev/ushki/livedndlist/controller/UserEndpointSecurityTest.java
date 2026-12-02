package dev.ushki.livedndlist.controller;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.config.SecurityConfig;
import dev.ushki.livedndlist.dto.response.UserResponse;
import dev.ushki.livedndlist.security.jwt.JwtAuthenticationEntryPoint;
import dev.ushki.livedndlist.security.jwt.JwtAuthenticationFilter;
import dev.ushki.livedndlist.security.jwt.JwtTokenProvider;
import dev.ushki.livedndlist.service.TokenBlacklistService;
import dev.ushki.livedndlist.service.UserService;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(UserController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtAuthenticationEntryPoint.class})
@DisplayName("User endpoint security")
class UserEndpointSecurityTest {

  @Autowired
  private MockMvc mockMvc;

  @MockitoBean
  private UserService userService;

  @MockitoBean
  private JwtTokenProvider jwtTokenProvider;

  @MockitoBean
  private UserDetailsService userDetailsService;

  @MockitoBean
  private TokenBlacklistService tokenBlacklistService;

  @Test
  @DisplayName("Anonymous callers cannot list users")
  void anonymousCannotListUsers() throws Exception {
    mockMvc.perform(get("/api/v1/users"))
        .andExpect(status().isUnauthorized());

    verifyNoInteractions(userService);
  }

  @Test
  @DisplayName("Regular users cannot list or manage other accounts")
  void regularUserCannotListUsers() throws Exception {
    mockMvc.perform(get("/api/v1/users").with(user("alice").roles("USER")))
        .andExpect(status().isForbidden());

    verifyNoInteractions(userService);
  }

  @Test
  @DisplayName("Administrators can list users")
  void adminCanListUsers() throws Exception {
    when(userService.getAllUsers(null, null)).thenReturn(List.of());

    mockMvc.perform(get("/api/v1/users").with(user("admin").roles("ADMIN")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.success").value(true));
  }

  @Test
  @DisplayName("Regular users can still read their own profile")
  void regularUserCanReadOwnProfile() throws Exception {
    when(userService.getUserByUsername("alice")).thenReturn(UserResponse.builder()
        .id(1L)
        .username("alice")
        .email("alice@example.com")
        .roles(Set.of(dev.ushki.livedndlist.enums.Role.ROLE_USER))
        .enabled(true)
        .build());

    mockMvc.perform(get("/api/v1/users/me").with(user("alice").roles("USER")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.username").value("alice"));
  }
}
