package dev.ushki.livedndlist.dto.dnd.seed;

import dev.ushki.livedndlist.enums.DndClassFeatureType;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndClassFeatureSeed {

  private String key;
  private String name;
  private String desc;
  private DndClassFeatureType featureType;
  private List<DndGainedAtSeed> gainedAt;
  private List<DndClassTableDataSeed> dataForClassTable;
}
