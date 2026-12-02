package dev.ushki.livedndlist.dto.dnd.seed;

import dev.ushki.livedndlist.enums.SpellSchool;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndSpellSeed {

  private String name;
  private Integer level;
  private SpellSchool school;
  private String castingTime;
  private String range;
  private String components;
  private String duration;
  private boolean concentration;
  private boolean ritual;
  private String description;
  private String higherLevels;
}
