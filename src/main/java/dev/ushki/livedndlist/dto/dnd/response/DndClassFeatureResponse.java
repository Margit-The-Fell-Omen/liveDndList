package dev.ushki.livedndlist.dto.dnd.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import dev.ushki.livedndlist.enums.DndClassFeatureType;
import java.util.List;
import lombok.Data;

@Data
public class DndClassFeatureResponse {

  private String key;
  private String name;
  private String desc;

  @JsonProperty("feature_type")
  private DndClassFeatureType featureType;

  @JsonProperty("gained_at")
  private List<DndGainedAtResponse> gainedAt;

  @JsonProperty("data_for_class_table")
  private List<DndClassTableDataResponse> dataForClassTable;
}
