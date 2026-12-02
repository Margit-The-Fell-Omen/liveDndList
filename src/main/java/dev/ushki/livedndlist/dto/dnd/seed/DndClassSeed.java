package dev.ushki.livedndlist.dto.dnd.seed;

import dev.ushki.livedndlist.enums.AbilityType;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DndClassSeed {

  private String key;
  private String name;
  private String desc;
  private String hitDice;
  private String hitDiceName;
  private String hitPointsOn1stLevel;
  private String hitPointsOnHigherLevels;
  private List<AbilityType> savingThrows;
  private String parentClassKey;
  private String parentClassName;
  private String documentKey;
  private List<DndClassFeatureSeed> features;
}
