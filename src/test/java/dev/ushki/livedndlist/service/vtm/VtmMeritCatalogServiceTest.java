package dev.ushki.livedndlist.service.vtm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.cache.CompositeKey;
import dev.ushki.livedndlist.dto.vtm.response.VtmMeritResponse;
import dev.ushki.livedndlist.entity.vtm.VtmMerit;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.mapper.vtm.VtmCatalogMapper;
import dev.ushki.livedndlist.repository.vtm.VtmMeritRepository;
import java.util.List;
import java.util.function.Supplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VtmMeritCatalogServiceTest {

  @Mock
  private VtmMeritRepository meritRepository;
  @Mock
  private VtmCatalogMapper catalogMapper;
  @Mock
  private CacheManager cacheManager;

  @InjectMocks
  private VtmMeritCatalogService service;

  @BeforeEach
  void setUp() {
    when(cacheManager.get(any(), any(), any())).thenAnswer(invocation -> {
      Supplier<List<VtmMeritResponse>> supplier = invocation.getArgument(2);
      return supplier.get();
    });
  }

  @Test
  void listMeritsWithoutCategoryLoadsAllInOrder() {
    VtmMerit merit = VtmMerit.builder().id(1L).name("Acute Sense")
        .category(TraitCategory.PHYSICAL).points(1).build();
    VtmMeritResponse response = VtmMeritResponse.builder().id(1L).name("Acute Sense")
        .category(TraitCategory.PHYSICAL).points(1).build();
    when(meritRepository.findAllByOrderByNameAsc()).thenReturn(List.of(merit));
    when(catalogMapper.toMeritResponse(merit)).thenReturn(response);

    List<VtmMeritResponse> result = service.listMerits(null);

    assertThat(result).containsExactly(response);
    verify(cacheManager).get(eq("VtmCatalog"), any(CompositeKey.class), any());
    verify(meritRepository).findAllByOrderByNameAsc();
  }

  @Test
  void listMeritsWithCategoryFiltersByCategory() {
    VtmMerit merit = VtmMerit.builder().id(2L).name("Iron Will")
        .category(TraitCategory.MENTAL).points(2).build();
    VtmMeritResponse response = VtmMeritResponse.builder().id(2L).name("Iron Will")
        .category(TraitCategory.MENTAL).points(2).build();
    when(meritRepository.findAllByCategoryOrderByNameAsc(TraitCategory.MENTAL))
        .thenReturn(List.of(merit));
    when(catalogMapper.toMeritResponse(merit)).thenReturn(response);

    List<VtmMeritResponse> result = service.listMerits(TraitCategory.MENTAL);

    assertThat(result).containsExactly(response);
    verify(meritRepository).findAllByCategoryOrderByNameAsc(TraitCategory.MENTAL);
  }

  @Test
  void listMeritsReturnsEmptyWhenCatalogEmpty() {
    when(meritRepository.findAllByOrderByNameAsc()).thenReturn(List.of());

    assertThat(service.listMerits(null)).isEmpty();
  }
}
