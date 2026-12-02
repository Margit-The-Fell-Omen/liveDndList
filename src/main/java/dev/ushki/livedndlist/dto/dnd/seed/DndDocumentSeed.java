package dev.ushki.livedndlist.dto.dnd.seed;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndDocumentSeed {

  private String key;
  private String name;
  private String type;
  private String displayName;
  private String permalink;
  private DndReferenceSeed publisher;
  private DndReferenceSeed gameSystem;
}
