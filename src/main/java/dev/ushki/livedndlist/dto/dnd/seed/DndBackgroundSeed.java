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
public class DndBackgroundSeed {

  private String key;
  private String name;
  private String desc;
  private String documentKey;
  private List<DndBenefitSeed> benefits;
}
