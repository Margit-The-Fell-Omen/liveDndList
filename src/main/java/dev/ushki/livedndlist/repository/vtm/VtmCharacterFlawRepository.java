package dev.ushki.livedndlist.repository.vtm;

import dev.ushki.livedndlist.entity.vtm.VtmCharacterFlaw;
import dev.ushki.livedndlist.entity.vtm.VtmCharacterFlawKey;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface VtmCharacterFlawRepository
    extends JpaRepository<VtmCharacterFlaw, VtmCharacterFlawKey> {

  @Query("SELECT f FROM VtmCharacterFlaw f WHERE f.id.characterId = :characterId")
  List<VtmCharacterFlaw> findByCharacterId(@Param("characterId") Long characterId);

  @Modifying
  @Query("DELETE FROM VtmCharacterFlaw f WHERE f.id.characterId = :characterId")
  void deleteByCharacterId(@Param("characterId") Long characterId);
}
