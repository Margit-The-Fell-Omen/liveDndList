package dev.ushki.livedndlist.dto.vtm.seed;

import dev.ushki.livedndlist.enums.TraitCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VtmMeritSeed {

  private String name;
  private TraitCategory category;
  private Integer points;
  private String description;
  private String sourcebook;
}
