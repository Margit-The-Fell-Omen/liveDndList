package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.ushki.livedndlist.IntegrationTestContainers;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/**
 * End-to-end tests over the real HTTP stack: a random-port Tomcat server, the security filter
 * chain with genuine JWT authentication, the controllers, the VtM services and the real
 * PostgreSQL/Redis test containers. Covers the whole "VtM partition" from login to deletion.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@DisplayName("VtM HTTP end-to-end (partition)")
class VtmEndToEndTest {

  @DynamicPropertySource
  static void registerProps(DynamicPropertyRegistry registry) {
    IntegrationTestContainers.register(registry);
  }

  @LocalServerPort
  private int port;

  @Autowired
  private ObjectMapper objectMapper;

  private final HttpClient http = HttpClient.newBuilder()
      .connectTimeout(Duration.ofSeconds(10))
      .build();

  private String base() {
    return "http://localhost:" + port;
  }

  private HttpResponse<String> send(String method, String path, String token, Object body)
      throws Exception {
    HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(base() + path))
        .timeout(Duration.ofSeconds(20))
        .header("Accept", "application/json");
    if (token != null) {
      builder.header("Authorization", "Bearer " + token);
    }
    if (body == null) {
      builder.method(method, HttpRequest.BodyPublishers.noBody());
    } else {
      builder.header("Content-Type", "application/json");
      builder.method(method,
          HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)));
    }
    return http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
  }

  private JsonNode json(HttpResponse<String> response) throws Exception {
    return objectMapper.readTree(response.body());
  }

  private List<JsonNode> list(JsonNode array) {
    List<JsonNode> nodes = new ArrayList<>();
    array.forEach(nodes::add);
    return nodes;
  }

  private JsonNode findByName(JsonNode array, String name) {
    for (JsonNode node : array) {
      if (node.path("name").asText().equals(name)) {
        return node;
      }
    }
    throw new AssertionError("Entry not found: " + name);
  }

  private String registerAndLogin() throws Exception {
    String username = "e2e" + System.nanoTime();
    String password = "secret123";

    HttpResponse<String> register = send("POST", "/api/v1/auth/register", null, Map.of(
        "username", username,
        "email", username + "@example.com",
        "password", password));
    assertThat(register.statusCode()).isEqualTo(201);

    HttpResponse<String> login = send("POST", "/api/v1/auth/login", null,
        Map.of("username", username, "password", password));
    assertThat(login.statusCode()).isEqualTo(200);

    String token = json(login).path("data").path("accessToken").asText();
    assertThat(token).isNotBlank();
    return token;
  }

  private JsonNode catalog(String path, String token) throws Exception {
    HttpResponse<String> response = send("GET", "/api/v1/vtm/catalog/" + path, token, null);
    assertThat(response.statusCode()).isEqualTo(200);
    return json(response).path("data");
  }

  private long idByName(JsonNode catalog, String name) {
    return findByName(catalog, name).path("id").asLong();
  }

  @Test
  @DisplayName("The VtM partition rejects unauthenticated requests")
  void unauthenticatedRequestsAreRejected() throws Exception {
    HttpResponse<String> response = send("GET", "/api/v1/vtm/catalog/clans", null, null);

    assertThat(response.statusCode()).isEqualTo(401);
  }

  @Test
  @DisplayName("The VtM catalog partition serves the seeded reference data")
  void catalogPartitionServesSeededData() throws Exception {
    String token = registerAndLogin();

    assertThat(list(catalog("clans", token))).hasSize(7);
    assertThat(list(catalog("predator-types", token))).hasSize(6);
    assertThat(list(catalog("disciplines", token))).hasSize(10);

    assertThat(list(catalog("merits", token))).hasSize(20);
    List<JsonNode> physicalMerits = list(catalog("merits?category=PHYSICAL", token));
    assertThat(physicalMerits).hasSize(7);
    physicalMerits.forEach(m ->
        assertThat(m.path("category").asText()).isEqualTo("PHYSICAL"));

    assertThat(list(catalog("flaws", token))).hasSize(19);
    List<JsonNode> mentalFlaws = list(catalog("flaws?category=MENTAL", token));
    assertThat(mentalFlaws).hasSize(5);
    mentalFlaws.forEach(f ->
        assertThat(f.path("category").asText()).isEqualTo("MENTAL"));
  }

  @Test
  @DisplayName("A character with merits, flaws and touchstones flows through the HTTP partition")
  void characterLedgerLifecycleOverHttp() throws Exception {
    String token = registerAndLogin();

    long brujah = idByName(catalog("clans", token), "Brujah");
    long alleycat = idByName(catalog("predator-types", token), "Alleycat");
    JsonNode merits = catalog("merits", token);
    long acuteSense = idByName(merits, "Acute Sense");
    long resources = idByName(merits, "Resources");
    long ironWill = idByName(merits, "Iron Will");
    long bestial = idByName(catalog("flaws", token), "Bestial");

    HttpResponse<String> chronicleResponse = send("POST", "/api/v1/vtm/chronicles", token,
        Map.of("title", "HTTP chronicle", "setting", "Chicago"));
    assertThat(chronicleResponse.statusCode()).isEqualTo(200);
    long chronicleId = json(chronicleResponse).path("data").path("id").asLong();

    Map<String, Object> createBody = new LinkedHashMap<>();
    createBody.put("clanId", brujah);
    createBody.put("predatorTypeId", alleycat);
    createBody.put("name", "Anna Livia");
    createBody.put("concept", "Enforcer");
    createBody.put("generation", 13);
    createBody.put("humanity", 7);
    createBody.put("bloodPotency", 2);
    createBody.put("merits", List.of(
        Map.of("meritId", acuteSense),
        Map.of("meritId", resources, "details", "Old money")));
    createBody.put("flaws", List.of(Map.of("flawId", bestial)));
    createBody.put("touchstones", List.of(Map.of(
        "name", "Martha",
        "conviction", "Protect the innocent",
        "description", "Her sister")));

    String charactersPath = "/api/v1/vtm/chronicles/" + chronicleId + "/characters";
    HttpResponse<String> createResponse = send("POST", charactersPath, token, createBody);
    assertThat(createResponse.statusCode()).isEqualTo(200);
    JsonNode created = json(createResponse).path("data");
    long characterId = created.path("id").asLong();
    assertThat(characterId).isPositive();

    assertThat(list(created.path("merits"))).hasSize(2);
    JsonNode acute = findByName(created.path("merits"), "Acute Sense");
    assertThat(acute.path("dots").asInt()).isEqualTo(1);
    assertThat(acute.path("category").asText()).isEqualTo("PHYSICAL");
    JsonNode resourcesNode = findByName(created.path("merits"), "Resources");
    assertThat(resourcesNode.path("dots").asInt()).isEqualTo(3);
    assertThat(resourcesNode.path("details").asText()).isEqualTo("Old money");
    assertThat(list(created.path("flaws"))).hasSize(1);
    assertThat(created.path("flaws").get(0).path("name").asText()).isEqualTo("Bestial");
    assertThat(list(created.path("touchstones"))).hasSize(1);
    assertThat(created.path("touchstones").get(0).path("name").asText()).isEqualTo("Martha");

    String characterPath = charactersPath + "/" + characterId;
    HttpResponse<String> fetched = send("GET", characterPath, token, null);
    assertThat(fetched.statusCode()).isEqualTo(200);
    assertThat(list(json(fetched).path("data").path("merits"))).hasSize(2);

    Map<String, Object> updateBody = new LinkedHashMap<>();
    updateBody.put("clanId", brujah);
    updateBody.put("predatorTypeId", alleycat);
    updateBody.put("name", "Anna Livia");
    updateBody.put("merits", List.of(Map.of("meritId", ironWill, "dots", 3)));
    updateBody.put("flaws", List.of());
    // touchstones intentionally omitted: they must be preserved

    HttpResponse<String> updateResponse = send("PUT", characterPath, token, updateBody);
    assertThat(updateResponse.statusCode()).isEqualTo(200);
    JsonNode updated = json(updateResponse).path("data");
    assertThat(list(updated.path("merits"))).hasSize(1);
    assertThat(updated.path("merits").get(0).path("name").asText()).isEqualTo("Iron Will");
    assertThat(updated.path("merits").get(0).path("dots").asInt()).isEqualTo(3);
    assertThat(list(updated.path("flaws"))).isEmpty();
    assertThat(list(updated.path("touchstones"))).hasSize(1);

    HttpResponse<String> deleteResponse = send("DELETE", characterPath, token, null);
    assertThat(deleteResponse.statusCode()).isEqualTo(200);

    HttpResponse<String> afterDelete = send("GET", characterPath, token, null);
    assertThat(afterDelete.statusCode()).isEqualTo(404);
  }

  @Test
  @DisplayName("The HTTP partition enforces character ownership")
  void ownershipIsEnforcedOverHttp() throws Exception {
    String alice = registerAndLogin();
    String bob = registerAndLogin();

    long brujah = idByName(catalog("clans", alice), "Brujah");
    long alleycat = idByName(catalog("predator-types", alice), "Alleycat");

    HttpResponse<String> chronicleResponse = send("POST", "/api/v1/vtm/chronicles", alice,
        Map.of("title", "Alice only"));
    long chronicleId = json(chronicleResponse).path("data").path("id").asLong();

    HttpResponse<String> createResponse = send("POST",
        "/api/v1/vtm/chronicles/" + chronicleId + "/characters", alice,
        Map.of("clanId", brujah, "predatorTypeId", alleycat, "name", "Anna"));
    assertThat(createResponse.statusCode()).isEqualTo(200);
    long characterId = json(createResponse).path("data").path("id").asLong();

    HttpResponse<String> bobGet = send("GET",
        "/api/v1/vtm/chronicles/" + chronicleId + "/characters/" + characterId, bob, null);

    assertThat(bobGet.statusCode()).isGreaterThanOrEqualTo(400);
    assertThat(json(bobGet).path("success").asBoolean()).isFalse();

    HttpResponse<String> bobChronicles = send("GET", "/api/v1/vtm/chronicles", bob, null);
    assertThat(bobChronicles.statusCode()).isEqualTo(200);
    assertThat(json(bobChronicles).path("data").path("content")).isEmpty();
  }
}
