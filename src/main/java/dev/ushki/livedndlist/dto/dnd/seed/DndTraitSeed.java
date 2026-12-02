package dev.ushki.livedndlist.dto.dnd.seed;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndTraitSeed {

  private String name;
  private String desc;
  private String type;
  private Integer order;
}
