package dev.ushki.livedndlist.dto.dnd.response;

import java.util.List;
import lombok.Data;

@Data
public class DndRaceResponse {

  private String name;
  private String key;
  private String desc;
  private boolean isSubspecies;
  private String subraceOf;
  private List<String> subraceOfThis;
  private List<DndTraitResponse> traits;
  private DndDocumentResponse document;
}
