package dev.ushki.livedndlist.service.vtm;

import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.cache.CompositeKey;
import dev.ushki.livedndlist.dto.vtm.response.VtmFlawResponse;
import dev.ushki.livedndlist.enums.TraitCategory;
import dev.ushki.livedndlist.mapper.vtm.VtmCatalogMapper;
import dev.ushki.livedndlist.repository.vtm.VtmFlawRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Read access to the VtM flaw catalog, cached via the shared {@link CacheManager}.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VtmFlawCatalogService {

  private static final String CACHE_NAMESPACE = "VtmCatalog";

  private final VtmFlawRepository flawRepository;
  private final VtmCatalogMapper catalogMapper;
  private final CacheManager cacheManager;

  public List<VtmFlawResponse> listFlaws(TraitCategory category) {
    if (category != null) {
      return cacheManager.get(CACHE_NAMESPACE, new CompositeKey("flaws", category.name()),
          () -> flawRepository.findAllByCategoryOrderByNameAsc(category).stream()
              .map(catalogMapper::toFlawResponse)
              .toList());
    }
    return cacheManager.get(CACHE_NAMESPACE, new CompositeKey("flaws", "ALL"),
        () -> flawRepository.findAllByOrderByNameAsc().stream()
            .map(catalogMapper::toFlawResponse)
            .toList());
  }
}
