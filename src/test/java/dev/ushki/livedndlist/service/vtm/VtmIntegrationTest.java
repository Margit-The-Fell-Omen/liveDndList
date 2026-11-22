package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.ushki.livedndlist.AbstractIntegrationTest;
import dev.ushki.livedndlist.controller.vtm.VtmCatalogController;
import dev.ushki.livedndlist.dto.response.PageResponse;
import dev.ushki.livedndlist.dto.vtm.request.ChronicleRequest;
import dev.ushki.livedndlist.dto.vtm.request.MortalMaskRequest;
import dev.ushki.livedndlist.dto.vtm.request.VtmCharacterRequest;
import dev.ushki.livedndlist.dto.vtm.request.VtmDisciplineAssignmentRequest;
import dev.ushki.livedndlist.dto.vtm.request.VtmDotsUpdateRequest;
import dev.ushki.livedndlist.dto.vtm.response.ChronicleResponse;
import dev.ushki.livedndlist.dto.vtm.response.ChronicleSummaryResponse;
import dev.ushki.livedndlist.dto.vtm.response.MortalMaskResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmCharacterResponse;
import dev.ushki.livedndlist.dto.vtm.response.VtmPowerResponse;
import dev.ushki.livedndlist.entity.User;
import dev.ushki.livedndlist.entity.vtm.VtmCharacter;
import dev.ushki.livedndlist.entity.vtm.VtmClan;
import dev.ushki.livedndlist.entity.vtm.VtmDiscipline;
import dev.ushki.livedndlist.entity.vtm.VtmPredatorType;
import dev.ushki.livedndlist.enums.DisciplineType;
import dev.ushki.livedndlist.repository.UserRepository;
import dev.ushki.livedndlist.repository.vtm.VtmCharacterRepository;
import dev.ushki.livedndlist.repository.vtm.VtmChronicleRepository;
import dev.ushki.livedndlist.repository.vtm.VtmClanRepository;
import dev.ushki.livedndlist.repository.vtm.VtmDisciplineRepository;
import dev.ushki.livedndlist.repository.vtm.VtmPowerRepository;
import dev.ushki.livedndlist.repository.vtm.VtmPredatorTypeRepository;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.transaction.annotation.Transactional;

/**
 * End-to-end verification of the VtM module against a real PostgreSQL schema (Flyway V16),
 * the bundled JSON catalog loaded by {@link VtmCatalogLoader} on startup, and the service layer.
 */
@DisplayName("VtM integration (real schema, startup seeding, services)")
@Transactional
class VtmIntegrationTest extends AbstractIntegrationTest {

  @Autowired
  private VtmClanRepository clanRepository;
  @Autowired
  private VtmDisciplineRepository disciplineRepository;
  @Autowired
  private VtmPredatorTypeRepository predatorTypeRepository;
  @Autowired
  private VtmPowerRepository powerRepository;
  @Autowired
  private VtmCharacterRepository characterRepository;
  @Autowired
  private VtmChronicleRepository chronicleRepository;
  @Autowired
  private UserRepository userRepository;
  @Autowired
  private VtmChronicleService chronicleService;
  @Autowired
  private VtmCharacterService characterService;
  @Autowired
  private VtmCatalogController catalogController;

  private User user(String username) {
    return userRepository.save(User.builder()
        .username(username)
        .email(username + "@example.com")
        .password("hash")
        .enabled(true)
        .build());
  }

  private VtmClan someClan() {
    return clanRepository.findByName("Brujah").orElseThrow();
  }

  private VtmPredatorType somePredatorType() {
    return predatorTypeRepository.findByName("Alleycat").orElseThrow();
  }

  private VtmDiscipline someDiscipline() {
    return disciplineRepository.findByName("Dominate").orElseThrow();
  }

  private ChronicleResponse chronicle(String username, String title) {
    return chronicleService.create(
        ChronicleRequest.builder().title(title).setting("Chicago").build(), username);
  }

  private VtmCharacterResponse character(Long chronicleId, String username, String name) {
    return characterService.create(chronicleId, VtmCharacterRequest.builder()
        .clanId(someClan().getId())
        .predatorTypeId(somePredatorType().getId())
        .name(name)
        .concept("Enforcer")
        .generation(13)
        .humanity(7)
        .bloodPotency(2)
        .build(), username);
  }

  @Test
  @DisplayName("Startup seeds the full catalog from bundled JSON")
  void startupSeedsCatalog() {
    assertThat(clanRepository.count()).isEqualTo(7);
    assertThat(disciplineRepository.count()).isEqualTo(10);
    assertThat(predatorTypeRepository.count()).isEqualTo(6);
    assertThat(powerRepository.count()).isEqualTo(32);

    VtmClan brujah = someClan();
    assertThat(brujah.getDisciplines()).isNotEmpty();
    assertThat(powerRepository.findByDisciplineIdOrderByLevelAscNameAsc(
        someDiscipline().getId())).isNotEmpty();
  }

  @Test
  @DisplayName("Catalog endpoints serve the seeded data, including discipline and level filters")
  void catalogEndpointsServeSeededData() {
    assertThat(catalogController.listClans().getData()).hasSize(7);
    assertThat(catalogController.listPredatorTypes().getData()).hasSize(6);
    assertThat(catalogController.listDisciplines(null).getData()).hasSize(10);
    assertThat(catalogController.listDisciplines(DisciplineType.PHYSICAL).getData())
        .isNotEmpty()
        .allSatisfy(d -> assertThat(d.getDisciplineType()).isEqualTo(DisciplineType.PHYSICAL));

    VtmDiscipline potence = disciplineRepository.findByName("Potence").orElseThrow();
    List<VtmPowerResponse> allPowers =
        catalogController.listPowers(potence.getId(), null).getData();
    List<VtmPowerResponse> lowPowers =
        catalogController.listPowers(potence.getId(), 2).getData();

    assertThat(allPowers).isNotEmpty();
    assertThat(lowPowers).isNotEmpty()
        .allSatisfy(p -> assertThat(p.getLevel()).isLessThanOrEqualTo(2));
    assertThat(lowPowers.size()).isLessThanOrEqualTo(allPowers.size());
  }

  @Test
  @DisplayName("Chronicle + character lifecycle persists through the real database")
  void chronicleAndCharacterLifecycle() {
    user("alice");
    ChronicleResponse chronicle = chronicle("alice", "Night over Chicago");

    VtmCharacterResponse created = character(chronicle.getId(), "alice", "Anna Livia");
    assertThat(created.getId()).isNotNull();
    assertThat(created.getChronicleId()).isEqualTo(chronicle.getId());
    assertThat(created.getClanName()).isEqualTo("Brujah");
    assertThat(created.getPredatorTypeName()).isEqualTo("Alleycat");
    assertThat(created.getDisciplines()).isEmpty();

    VtmDiscipline dominate = someDiscipline();
    VtmCharacterResponse withDiscipline = characterService.assignDiscipline(created.getId(),
        VtmDisciplineAssignmentRequest.builder()
            .disciplineId(dominate.getId()).dots(2).build(), "alice");
    assertThat(withDiscipline.getDisciplines()).hasSize(1);
    assertThat(withDiscipline.getDisciplines().get(0).getDisciplineName()).isEqualTo("Dominate");
    assertThat(withDiscipline.getDisciplines().get(0).getDots()).isEqualTo(2);
    assertThat(withDiscipline.getDisciplines().get(0).getPowers())
        .allSatisfy(p -> assertThat(p.getLevel()).isLessThanOrEqualTo(2));

    VtmCharacterResponse withMoreDots = characterService.updateDots(created.getId(),
        dominate.getId(), VtmDotsUpdateRequest.builder().dots(4).build(), "alice");
    assertThat(withMoreDots.getDisciplines().get(0).getDots()).isEqualTo(4);

    MortalMaskResponse mask = characterService.saveMask(created.getId(),
        MortalMaskRequest.builder()
            .mortalName("John Doe").occupation("Cab driver").coverStory("Drifter").build(),
        "alice");
    assertThat(mask.getId()).isNotNull();
    assertThat(characterService.getMask(created.getId(), "alice").getMortalName())
        .isEqualTo("John Doe");
    assertThat(characterService.getById(created.getId(), "alice").getMask()).isNotNull();

    characterService.removeDiscipline(created.getId(), dominate.getId(), "alice");
    assertThat(characterService.getById(created.getId(), "alice").getDisciplines()).isEmpty();

    characterService.delete(created.getId(), "alice");
    assertThat(characterRepository.findById(created.getId())).isEmpty();
  }

  @Test
  @DisplayName("Ownership is enforced for chronicles and their characters")
  void ownershipIsEnforced() {
    user("alice");
    user("bob");
    ChronicleResponse aliceChronicle = chronicle("alice", "Alice's chronicle");
    VtmCharacterResponse aliceCharacter =
        character(aliceChronicle.getId(), "alice", "Anna");

    assertThatThrownBy(() -> chronicleService.getById(aliceChronicle.getId(), "bob"))
        .isInstanceOf(AccessDeniedException.class);
    assertThatThrownBy(() -> characterService.getById(aliceCharacter.getId(), "bob"))
        .isInstanceOf(AccessDeniedException.class);
    assertThatThrownBy(() -> characterService.listByChronicle(
        aliceChronicle.getId(), "bob", PageRequest.of(0, 20)))
        .isInstanceOf(AccessDeniedException.class);
    assertThatThrownBy(() -> characterService.assignDiscipline(aliceCharacter.getId(),
        VtmDisciplineAssignmentRequest.builder()
            .disciplineId(someDiscipline().getId()).dots(1).build(), "bob"))
        .isInstanceOf(AccessDeniedException.class);
  }

  @Test
  @DisplayName("Characters are listed and paginated per chronicle")
  void charactersAreListedPerChronicle() {
    user("alice");
    ChronicleResponse first = chronicle("alice", "First");
    ChronicleResponse second = chronicle("alice", "Second");
    character(first.getId(), "alice", "Anna");
    character(first.getId(), "alice", "Bella");
    character(second.getId(), "alice", "Carla");

    PageResponse<VtmCharacterResponse> firstPage =
        characterService.listByChronicle(first.getId(), "alice", PageRequest.of(0, 20));

    assertThat(firstPage.getContent()).hasSize(2);
    assertThat(firstPage.getContent()).extracting(VtmCharacterResponse::getName)
        .containsExactlyInAnyOrder("Anna", "Bella");

    PageResponse<ChronicleSummaryResponse> chronicles =
        chronicleService.getAllByPlayer("alice", PageRequest.of(0, 20));
    assertThat(chronicles.getContent()).hasSize(2);
    ChronicleSummaryResponse firstSummary = chronicles.getContent().stream()
        .filter(c -> c.getId().equals(first.getId())).findFirst().orElseThrow();
    assertThat(firstSummary.getCharacterCount()).isEqualTo(2);
  }

  @Test
  @DisplayName("Deleting a chronicle removes its characters")
  void deletingChronicleCascadesCharacters() {
    user("alice");
    ChronicleResponse chronicle = chronicle("alice", "Doomed");
    VtmCharacterResponse created = character(chronicle.getId(), "alice", "Anna");
    Long characterId = created.getId();

    chronicleService.delete(chronicle.getId(), "alice");

    assertThat(chronicleRepository.findById(chronicle.getId())).isEmpty();
    assertThat(characterRepository.findById(characterId)).isEmpty();
  }

  @Test
  @DisplayName("Chronicle status can be changed and is persisted")
  void chronicleStatusUpdate() {
    user("alice");
    ChronicleResponse chronicle = chronicle("alice", "Status test");

    ChronicleResponse archived = chronicleService.updateStatus(chronicle.getId(),
        dev.ushki.livedndlist.dto.vtm.request.ChronicleStatusRequest.builder()
            .status(dev.ushki.livedndlist.enums.ChronicleStatus.ARCHIVED).build(), "alice");

    assertThat(archived.getStatus())
        .isEqualTo(dev.ushki.livedndlist.enums.ChronicleStatus.ARCHIVED);
    assertThat(chronicleService.getById(chronicle.getId(), "alice").getStatus())
        .isEqualTo(dev.ushki.livedndlist.enums.ChronicleStatus.ARCHIVED);
  }

  @Test
  @DisplayName("Unknown clan / predator type ids are rejected")
  void unknownCatalogReferencesAreRejected() {
    user("alice");
    ChronicleResponse chronicle = chronicle("alice", "Bad refs");

    assertThatThrownBy(() -> characterService.create(chronicle.getId(),
        VtmCharacterRequest.builder().clanId(999_999L)
            .predatorTypeId(somePredatorType().getId()).name("Ghost").build(), "alice"))
        .isInstanceOf(dev.ushki.livedndlist.exceptions.ResourceNotFoundException.class);

    assertThatThrownBy(() -> characterService.create(chronicle.getId(),
        VtmCharacterRequest.builder().clanId(someClan().getId())
            .predatorTypeId(999_999L).name("Ghost").build(), "alice"))
        .isInstanceOf(dev.ushki.livedndlist.exceptions.ResourceNotFoundException.class);
  }
}