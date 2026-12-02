package dev.ushki.livedndlist.dto.dnd.seed;

import dev.ushki.livedndlist.enums.DndFeatType;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndFeatSeed {

  private String key;
  private String name;
  private String desc;
  private DndFeatType type;
  private boolean hasPrerequisite;
  private String prerequisite;
  private List<String> benefits;
  private String documentKey;
}
