package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.dto.dnd.seed.DndDocumentSeed;
import dev.ushki.livedndlist.entity.dndCharacter.document.Document;
import dev.ushki.livedndlist.mapper.DocumentMapper;
import dev.ushki.livedndlist.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a source document and its embedded publisher/game system.
 */
@Service
@RequiredArgsConstructor
public class DndDocumentSeeder {

  private final DocumentRepository documentRepository;
  private final DocumentMapper documentMapper;

  @Transactional
  public void seed(DndDocumentSeed seed) {
    if (seed == null || seed.getKey() == null || seed.getKey().isBlank()) {
      return;
    }

    Document mapped = documentMapper.toEntity(seed);
    Document document = documentRepository.findByKey(seed.getKey()).orElseGet(Document::new);
    document.setKey(mapped.getKey());
    document.setName(mapped.getName());
    document.setType(mapped.getType());
    document.setDisplayName(mapped.getDisplayName());
    document.setPermalink(mapped.getPermalink());
    document.setPublisher(mapped.getPublisher());
    document.setGamesystem(mapped.getGamesystem());
    documentRepository.save(document);
  }
}
