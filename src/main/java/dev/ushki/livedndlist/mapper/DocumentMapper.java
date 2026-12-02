package dev.ushki.livedndlist.mapper;

import dev.ushki.livedndlist.dto.dnd.response.DndDocumentResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndReferenceResponse;
import dev.ushki.livedndlist.dto.dnd.seed.DndDocumentSeed;
import dev.ushki.livedndlist.dto.dnd.seed.DndReferenceSeed;
import dev.ushki.livedndlist.entity.dndCharacter.document.Document;
import dev.ushki.livedndlist.entity.dndCharacter.document.GameSystem;
import dev.ushki.livedndlist.entity.dndCharacter.document.Publisher;
import org.springframework.stereotype.Component;

@Component
public class DocumentMapper {

  public Document toEntity(DndDocumentSeed seed) {
    if (seed == null) {
      return null;
    }
    return Document.builder()
        .key(seed.getKey())
        .name(seed.getName())
        .type(seed.getType())
        .displayName(seed.getDisplayName())
        .permalink(seed.getPermalink())
        .publisher(toPublisher(seed.getPublisher()))
        .gamesystem(toGameSystem(seed.getGameSystem()))
        .build();
  }

  public DndDocumentResponse toDto(Document entity) {
    if (entity == null) {
      return null;
    }
    DndDocumentResponse dto = new DndDocumentResponse();
    dto.setKey(entity.getKey());
    dto.setName(entity.getName());
    dto.setType(entity.getType());
    dto.setDisplayName(entity.getDisplayName());
    dto.setPermalink(entity.getPermalink());
    dto.setPublisher(toReferenceDto(entity.getPublisher()));
    dto.setGameSystem(toReferenceDto(entity.getGamesystem()));
    return dto;
  }

  private Publisher toPublisher(DndReferenceSeed seed) {
    if (seed == null) {
      return null;
    }
    return Publisher.builder()
        .key(seed.getKey())
        .name(seed.getName())
        .build();
  }

  private GameSystem toGameSystem(DndReferenceSeed seed) {
    if (seed == null) {
      return null;
    }
    return GameSystem.builder()
        .key(seed.getKey())
        .name(seed.getName())
        .build();
  }

  private DndReferenceResponse toReferenceDto(Publisher entity) {
    if (entity == null) {
      return null;
    }
    return new DndReferenceResponse(entity.getKey(), entity.getName());
  }

  private DndReferenceResponse toReferenceDto(GameSystem entity) {
    if (entity == null) {
      return null;
    }
    return new DndReferenceResponse(entity.getKey(), entity.getName());
  }
}
