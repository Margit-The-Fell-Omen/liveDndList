package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import dev.ushki.livedndlist.dto.vtm.seed.VtmMeritSeed;
import dev.ushki.livedndlist.entity.vtm.VtmMerit;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.repository.vtm.VtmMeritRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VtmMeritSeederTest {

  @Mock
  private VtmMeritRepository meritRepository;

  @InjectMocks
  private VtmMeritSeeder seeder;

  @Test
  void seedCreatesNewMeritWithDefaultPoints() {
    VtmMeritSeed seed = VtmMeritSeed.builder()
        .name("Acute Sense").category(TraitCategory.PHYSICAL)
        .description("Sharp").sourcebook("Core").build();
    when(meritRepository.findByName("Acute Sense")).thenReturn(Optional.empty());

    seeder.seed(seed);

    ArgumentCaptor<VtmMerit> captor = ArgumentCaptor.forClass(VtmMerit.class);
    verify(meritRepository).save(captor.capture());
    VtmMerit saved = captor.getValue();
    assertThat(saved.getName()).isEqualTo("Acute Sense");
    assertThat(saved.getCategory()).isEqualTo(TraitCategory.PHYSICAL);
    assertThat(saved.getPoints()).isEqualTo(1);
    assertThat(saved.getDescription()).isEqualTo("Sharp");
    assertThat(saved.getSourcebook()).isEqualTo("Core");
  }

  @Test
  void seedUpdatesExistingMerit() {
    VtmMerit existing = VtmMerit.builder()
        .id(1L).name("Acute Sense").category(TraitCategory.PHYSICAL).points(1).build();
    when(meritRepository.findByName("Acute Sense")).thenReturn(Optional.of(existing));
    VtmMeritSeed seed = VtmMeritSeed.builder()
        .name("Acute Sense").category(TraitCategory.MENTAL).points(2).build();

    seeder.seed(seed);

    verify(meritRepository).save(existing);
    assertThat(existing.getCategory()).isEqualTo(TraitCategory.MENTAL);
    assertThat(existing.getPoints()).isEqualTo(2);
  }

  @Test
  void seedIgnoresNullAndNamelessSeeds() {
    seeder.seed(null);
    seeder.seed(VtmMeritSeed.builder().build());

    verify(meritRepository, never()).save(any(VtmMerit.class));
  }
}
