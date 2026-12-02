package dev.ushki.livedndlist.dto.dnd.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DndTraitResponse {

  private String name;
  private String desc;
  private String type;
  private Integer order;
}
