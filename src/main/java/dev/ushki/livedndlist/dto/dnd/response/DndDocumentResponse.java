package dev.ushki.livedndlist.dto.dnd.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class DndDocumentResponse {

  private String name;
  private String key;
  private String type;

  @JsonProperty("display_name")
  private String displayName;

  private DndReferenceResponse publisher;

  @JsonProperty("gamesystem")
  private DndReferenceResponse gameSystem;

  private String permalink;
}
