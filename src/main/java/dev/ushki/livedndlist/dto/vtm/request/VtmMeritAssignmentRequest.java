package dev.ushki.livedndlist.dto.vtm.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Assignment of a reusable merit to a character")
public class VtmMeritAssignmentRequest {

  @NotNull(message = "Merit id is required")
  private Long meritId;

  @Min(value = 1, message = "Dots must be at least 1")
  private Integer dots;

  private String details;
}
