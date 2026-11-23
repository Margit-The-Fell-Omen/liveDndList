package dev.ushki.livedndlist.entity.vtm;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VtmCharacterFlawKey implements Serializable {

  @Column(name = "character_id")
  private Long characterId;

  @Column(name = "flaw_id")
  private Long flawId;
}
