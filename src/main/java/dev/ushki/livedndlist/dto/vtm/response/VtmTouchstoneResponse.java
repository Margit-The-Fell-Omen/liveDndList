package dev.ushki.livedndlist.dto.vtm.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "A mortal touchstone belonging to a character")
public class VtmTouchstoneResponse {

  private Long id;
  private String name;
  private String conviction;
  private String description;
}
