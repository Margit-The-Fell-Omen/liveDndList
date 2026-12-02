package dev.ushki.livedndlist.dto.dnd.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DndGainedAtResponse {

  private Integer level;
  private String detail;
}
