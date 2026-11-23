package dev.ushki.livedndlist.service.vtm;

import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.cache.CompositeKey;
import dev.ushki.livedndlist.dto.vtm.response.VtmMeritResponse;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.mapper.vtm.VtmCatalogMapper;
import dev.ushki.livedndlist.repository.vtm.VtmMeritRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Read access to the VtM merit catalog, cached via the shared {@link CacheManager}.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VtmMeritCatalogService {

  private static final String CACHE_NAMESPACE = "VtmCatalog";

  private final VtmMeritRepository meritRepository;
  private final VtmCatalogMapper catalogMapper;
  private final CacheManager cacheManager;

  public List<VtmMeritResponse> listMerits(TraitCategory category) {
    if (category != null) {
      return cacheManager.get(CACHE_NAMESPACE, new CompositeKey("merits", category.name()),
          () -> meritRepository.findAllByCategoryOrderByNameAsc(category).stream()
              .map(catalogMapper::toMeritResponse)
              .toList());
    }
    return cacheManager.get(CACHE_NAMESPACE, new CompositeKey("merits", "ALL"),
        () -> meritRepository.findAllByOrderByNameAsc().stream()
            .map(catalogMapper::toMeritResponse)
            .toList());
  }
}
