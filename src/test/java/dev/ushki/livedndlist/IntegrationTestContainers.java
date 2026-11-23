package dev.ushki.livedndlist;

import java.time.Duration;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.containers.wait.strategy.Wait;

/**
 * JVM-wide singleton PostgreSQL and Redis containers shared by every integration test.
 *
 * <p>They are started once as static fields (not via {@code @Container}/{@code @Testcontainers}),
 * because JUnit's lifecycle would stop a static container after the first test class, leaving
 * later test classes pointing at dead ports.</p>
 */
public final class IntegrationTestContainers {

  private static final PostgreSQLContainer<?> POSTGRES = startPostgres();

  private static final GenericContainer<?> REDIS = startRedis();

  private IntegrationTestContainers() {
  }

  private static PostgreSQLContainer<?> startPostgres() {
    PostgreSQLContainer<?> container = new PostgreSQLContainer<>("postgres:18-alpine")
        .withDatabaseName("livedndlist_test")
        .withUsername("test")
        .withPassword("test")
        .withStartupTimeout(Duration.ofMinutes(2));
    container.start();
    return container;
  }

  private static GenericContainer<?> startRedis() {
    GenericContainer<?> container = new GenericContainer<>("redis:8-alpine")
        .withExposedPorts(6379)
        .withStartupTimeout(Duration.ofMinutes(2))
        .waitingFor(Wait.forListeningPort());
    container.start();
    return container;
  }

  public static void register(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
    registry.add("spring.datasource.username", POSTGRES::getUsername);
    registry.add("spring.datasource.password", POSTGRES::getPassword);
    registry.add("spring.datasource.driver-class-name", () -> "org.postgresql.Driver");
    registry.add("spring.data.redis.host", REDIS::getHost);
    registry.add("spring.data.redis.port", () -> REDIS.getMappedPort(6379));
    registry.add("spring.data.redis.password", () -> "");
  }
}
