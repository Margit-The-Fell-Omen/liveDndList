package dev.ushki.livedndlist.service;

import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.dto.request.LoginRequest;
import dev.ushki.livedndlist.dto.request.RefreshTokenRequest;
import dev.ushki.livedndlist.dto.request.RegisterRequest;
import dev.ushki.livedndlist.dto.response.JwtResponse;
import dev.ushki.livedndlist.entity.User;
import dev.ushki.livedndlist.enums.Role;
import dev.ushki.livedndlist.exceptions.DuplicateResourceException;
import dev.ushki.livedndlist.exceptions.UnauthorizedException;
import dev.ushki.livedndlist.mapper.UserMapper;
import dev.ushki.livedndlist.repository.UserRepository;
import dev.ushki.livedndlist.security.jwt.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authenticationManager;
  private final JwtTokenProvider jwtTokenProvider;
  private final UserMapper userMapper;
  private final CacheManager cacheManager;
  private final TokenBlacklistService tokenBlacklistService;
  private final UserDetailsService userDetailsService;

  public JwtResponse login(LoginRequest request) {
    Authentication authentication = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
    );

    UserDetails userDetails = (UserDetails) authentication.getPrincipal();
    String accessToken = jwtTokenProvider.generateToken(userDetails);
    String refreshToken = jwtTokenProvider.generateRefreshToken(userDetails);

    User user = userRepository.findByUsername(request.getUsername()).orElseThrow();

    return JwtResponse.builder()
        .accessToken(accessToken)
        .refreshToken(refreshToken)
        .tokenType("Bearer")
        .expiresIn(jwtTokenProvider.getExpirationMs() / 1000)
        .user(userMapper.toResponse(user))
        .build();
  }

  public JwtResponse refresh(RefreshTokenRequest request) {
    String incomingRefreshToken = request.getRefreshToken();

    if (!jwtTokenProvider.validate(incomingRefreshToken)) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    if (!jwtTokenProvider.isRefreshToken(incomingRefreshToken)) {
      throw new UnauthorizedException("Provided token is not a refresh token");
    }

    if (tokenBlacklistService.isTokenBlacklisted(incomingRefreshToken)) {
      throw new UnauthorizedException("Refresh token has been revoked");
    }

    String username = jwtTokenProvider.getUsername(incomingRefreshToken);
    UserDetails userDetails = userDetailsService.loadUserByUsername(username);

    long oldRefreshTtl = jwtTokenProvider.getExpirationTimeFromToken(incomingRefreshToken)
        - System.currentTimeMillis();
    tokenBlacklistService.blacklistToken(incomingRefreshToken, oldRefreshTtl);

    String newAccessToken = jwtTokenProvider.generateToken(userDetails);
    String newRefreshToken = jwtTokenProvider.generateRefreshToken(userDetails);

    return JwtResponse.builder()
        .accessToken(newAccessToken)
        .refreshToken(newRefreshToken)
        .tokenType("Bearer")
        .expiresIn(jwtTokenProvider.getExpirationMs() / 1000)
        .build();
  }

  @Transactional
  public JwtResponse register(RegisterRequest request) {
    if (userRepository.existsByUsername(request.getUsername())) {
      throw new DuplicateResourceException("Username already exists");
    }

    if (userRepository.existsByEmail(request.getEmail())) {
      throw new DuplicateResourceException("Email already exists");
    }

    // The first account bootstraps the administrator role; every later account is a
    // regular user. Admin-only endpoints are protected by SecurityConfig.
    Role role = userRepository.count() == 0 ? Role.ROLE_ADMIN : Role.ROLE_USER;

    User user = User.builder()
        .username(request.getUsername())
        .email(request.getEmail())
        .password(passwordEncoder.encode(request.getPassword()))
        .role(role)
        .enabled(true)
        .build();

    User savedUser = userRepository.save(user);
    cacheManager.invalidateByPrefix("Users");

    UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getUsername());
    String accessToken = jwtTokenProvider.generateToken(userDetails);
    String refreshToken = jwtTokenProvider.generateRefreshToken(userDetails);

    return JwtResponse.builder()
        .accessToken(accessToken)
        .refreshToken(refreshToken)
        .tokenType("Bearer")
        .expiresIn(jwtTokenProvider.getExpirationMs() / 1000)
        .user(userMapper.toResponse(savedUser))
        .build();
  }
}
