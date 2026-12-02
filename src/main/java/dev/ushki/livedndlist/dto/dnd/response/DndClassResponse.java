package dev.ushki.livedndlist.dto.dnd.response;

import dev.ushki.livedndlist.enums.AbilityType;
import java.util.List;
import lombok.Data;

@Data
public class DndClassResponse {

  private String name;
  private String key;
  private String desc;
  private String hitDice;
  private String hitDiceName;
  private String hitPointsOn1stLevel;
  private String hitPointsOnHigherLevels;
  private List<AbilityType> savingThrows;
  private DndReferenceResponse subclassOf;
  private List<DndReferenceResponse> subclasses;
  private List<DndClassFeatureResponse> features;
  private DndDocumentResponse document;
}
