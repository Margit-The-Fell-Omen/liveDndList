package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import dev.ushki.livedndlist.dto.vtm.seed.VtmFlawSeed;
import dev.ushki.livedndlist.entity.vtm.VtmFlaw;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.repository.vtm.VtmFlawRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VtmFlawSeederTest {

  @Mock
  private VtmFlawRepository flawRepository;

  @InjectMocks
  private VtmFlawSeeder seeder;

  @Test
  void seedCreatesNewFlawWithDefaultPoints() {
    VtmFlawSeed seed = VtmFlawSeed.builder()
        .name("Bestial").category(TraitCategory.PHYSICAL)
        .description("Beast within").sourcebook("Core").build();
    when(flawRepository.findByName("Bestial")).thenReturn(Optional.empty());

    seeder.seed(seed);

    ArgumentCaptor<VtmFlaw> captor = ArgumentCaptor.forClass(VtmFlaw.class);
    verify(flawRepository).save(captor.capture());
    VtmFlaw saved = captor.getValue();
    assertThat(saved.getName()).isEqualTo("Bestial");
    assertThat(saved.getCategory()).isEqualTo(TraitCategory.PHYSICAL);
    assertThat(saved.getPoints()).isEqualTo(1);
    assertThat(saved.getDescription()).isEqualTo("Beast within");
    assertThat(saved.getSourcebook()).isEqualTo("Core");
  }

  @Test
  void seedUpdatesExistingFlaw() {
    VtmFlaw existing = VtmFlaw.builder()
        .id(1L).name("Bestial").category(TraitCategory.PHYSICAL).points(1).build();
    when(flawRepository.findByName("Bestial")).thenReturn(Optional.of(existing));
    VtmFlawSeed seed = VtmFlawSeed.builder()
        .name("Bestial").category(TraitCategory.SOCIAL).points(3).build();

    seeder.seed(seed);

    verify(flawRepository).save(existing);
    assertThat(existing.getCategory()).isEqualTo(TraitCategory.SOCIAL);
    assertThat(existing.getPoints()).isEqualTo(3);
  }

  @Test
  void seedIgnoresNullAndNamelessSeeds() {
    seeder.seed(null);
    seeder.seed(VtmFlawSeed.builder().build());

    verify(flawRepository, never()).save(any(VtmFlaw.class));
  }
}
