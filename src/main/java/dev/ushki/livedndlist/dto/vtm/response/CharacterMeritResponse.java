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
@Schema(description = "A merit possessed by a character")
public class CharacterMeritResponse {

  private Long meritId;
  private String name;
  private TraitCategory category;
  private Integer points;
  private Integer dots;
  private String details;
}
