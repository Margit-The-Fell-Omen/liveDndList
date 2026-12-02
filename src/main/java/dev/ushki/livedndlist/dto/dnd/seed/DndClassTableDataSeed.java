package dev.ushki.livedndlist.dto.dnd.seed;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndClassTableDataSeed {

  private Integer level;
  private String columnValue;
}
