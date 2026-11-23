package dev.ushki.livedndlist.dto.vtm.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "A mortal touchstone anchoring a vampire's Conviction")
public class VtmTouchstoneRequest {

  @NotBlank(message = "Touchstone name is required")
  private String name;

  private String conviction;

  private String description;
}
