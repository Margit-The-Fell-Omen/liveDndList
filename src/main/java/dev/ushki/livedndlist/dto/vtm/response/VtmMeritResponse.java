package dev.ushki.livedndlist.dto.vtm.response;

import dev.ushki.livedndlist.enums.TraitCategory;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Reusable merit from the VtM catalog")
public class VtmMeritResponse {

  private Long id;
  private String name;
  private TraitCategory category;
  private Integer points;
  private String description;
  private String sourcebook;
}
