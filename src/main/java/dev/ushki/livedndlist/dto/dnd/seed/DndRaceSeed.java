package dev.ushki.livedndlist.dto.dnd.seed;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndRaceSeed {

  private String key;
  private String name;
  private String desc;
  private boolean subspecies;
  private String parentRaceKey;
  private List<String> subracesOfThis;
  private String documentKey;
  private List<DndTraitSeed> traits;
}
