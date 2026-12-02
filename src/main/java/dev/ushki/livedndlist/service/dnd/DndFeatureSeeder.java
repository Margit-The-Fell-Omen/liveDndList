package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.service.features.FeatureFileProcessor;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

/**
 * Seeds feature/effect/choice rows from a local feature JSON file.
 */
@Service
@RequiredArgsConstructor
public class DndFeatureSeeder {

  private final FeatureFileProcessor featureFileProcessor;

  public void seed(Resource resource) throws IOException {
    featureFileProcessor.processFile(resource);
  }
}
