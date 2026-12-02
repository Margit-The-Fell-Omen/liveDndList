package dev.ushki.livedndlist.dto.dnd.response;

import lombok.Data;

@Data
public class DndBackgroundResponse {

  private String key;
  private String name;
  private String desc;
  private java.util.List<DndBackgroundBenefitResponse> benefits;
  private DndDocumentResponse document;
}
