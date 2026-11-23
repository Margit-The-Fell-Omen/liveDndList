package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.cache.CompositeKey;
import dev.ushki.livedndlist.dto.vtm.response.VtmFlawResponse;
import dev.ushki.livedndlist.entity.vtm.VtmFlaw;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.mapper.vtm.VtmCatalogMapper;
import dev.ushki.livedndlist.repository.vtm.VtmFlawRepository;
import java.util.List;
import java.util.function.Supplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VtmFlawCatalogServiceTest {

  @Mock
  private VtmFlawRepository flawRepository;
  @Mock
  private VtmCatalogMapper catalogMapper;
  @Mock
  private CacheManager cacheManager;

  @InjectMocks
  private VtmFlawCatalogService service;

  @BeforeEach
  void setUp() {
    when(cacheManager.get(any(), any(), any())).thenAnswer(invocation -> {
      Supplier<List<VtmFlawResponse>> supplier = invocation.getArgument(2);
      return supplier.get();
    });
  }

  @Test
  void listFlawsWithoutCategoryLoadsAllInOrder() {
    VtmFlaw flaw = VtmFlaw.builder().id(1L).name("Bestial")
        .category(TraitCategory.PHYSICAL).points(2).build();
    VtmFlawResponse response = VtmFlawResponse.builder().id(1L).name("Bestial")
        .category(TraitCategory.PHYSICAL).points(2).build();
    when(flawRepository.findAllByOrderByNameAsc()).thenReturn(List.of(flaw));
    when(catalogMapper.toFlawResponse(flaw)).thenReturn(response);

    List<VtmFlawResponse> result = service.listFlaws(null);

    assertThat(result).containsExactly(response);
    verify(cacheManager).get(eq("VtmCatalog"), any(CompositeKey.class), any());
    verify(flawRepository).findAllByOrderByNameAsc();
  }

  @Test
  void listFlawsWithCategoryFiltersByCategory() {
    VtmFlaw flaw = VtmFlaw.builder().id(2L).name("Nightmares")
        .category(TraitCategory.MENTAL).points(1).build();
    VtmFlawResponse response = VtmFlawResponse.builder().id(2L).name("Nightmares")
        .category(TraitCategory.MENTAL).points(1).build();
    when(flawRepository.findAllByCategoryOrderByNameAsc(TraitCategory.MENTAL))
        .thenReturn(List.of(flaw));
    when(catalogMapper.toFlawResponse(flaw)).thenReturn(response);

    List<VtmFlawResponse> result = service.listFlaws(TraitCategory.MENTAL);

    assertThat(result).containsExactly(response);
    verify(flawRepository).findAllByCategoryOrderByNameAsc(TraitCategory.MENTAL);
  }

  @Test
  void listFlawsReturnsEmptyWhenCatalogEmpty() {
    when(flawRepository.findAllByOrderByNameAsc()).thenReturn(List.of());

    assertThat(service.listFlaws(null)).isEmpty();
  }
}
