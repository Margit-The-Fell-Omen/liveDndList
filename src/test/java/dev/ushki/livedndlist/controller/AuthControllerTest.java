package dev.ushki.livedndlist.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.ushki.livedndlist.dto.request.RegisterRequest;
import dev.ushki.livedndlist.dto.response.JwtResponse;
import dev.ushki.livedndlist.dto.response.UserResponse;
import dev.ushki.livedndlist.enums.Role;
import dev.ushki.livedndlist.security.jwt.JwtTokenProvider;
import dev.ushki.livedndlist.service.AuthService;
import dev.ushki.livedndlist.service.TokenBlacklistService;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
@DisplayName("Auth controller")
class AuthControllerTest {

  @Mock
  private AuthService authService;
  @Mock
  private JwtTokenProvider jwtTokenProvider;
  @Mock
  private TokenBlacklistService tokenBlacklistService;

  private MockMvc mockMvc;

  @BeforeEach
  void setUp() {
    mockMvc = MockMvcBuilders
        .standaloneSetup(new AuthController(authService, jwtTokenProvider, tokenBlacklistService))
        .build();
  }

  @Test
  @DisplayName("Registration returns the token payload expected by the frontend")
  void registrationReturnsTokenPayload() throws Exception {
    JwtResponse response = JwtResponse.builder()
        .accessToken("access-token")
        .refreshToken("refresh-token")
        .tokenType("Bearer")
        .expiresIn(3600L)
        .user(UserResponse.builder()
            .id(1L)
            .username("newuser")
            .email("new@test.com")
            .roles(Set.of(Role.ROLE_USER))
            .enabled(true)
            .build())
        .build();

    when(authService.register(any(RegisterRequest.class))).thenReturn(response);

    mockMvc.perform(post("/api/v1/auth/register")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"username":"newuser","email":"new@test.com","password":"password123"}
                """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.success").value(true))
        .andExpect(jsonPath("$.data.accessToken").value("access-token"))
        .andExpect(jsonPath("$.data.refreshToken").value("refresh-token"))
        .andExpect(jsonPath("$.data.user.username").value("newuser"));
  }
}
