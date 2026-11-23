package dev.ushki.livedndlist.repository.vtm;

import dev.ushki.livedndlist.entity.vtm.VtmCharacterMerit;
import dev.ushki.livedndlist.entity.vtm.VtmCharacterMeritKey;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface VtmCharacterMeritRepository
    extends JpaRepository<VtmCharacterMerit, VtmCharacterMeritKey> {

  @Query("SELECT m FROM VtmCharacterMerit m WHERE m.id.characterId = :characterId")
  List<VtmCharacterMerit> findByCharacterId(@Param("characterId") Long characterId);

  @Modifying
  @Query("DELETE FROM VtmCharacterMerit m WHERE m.id.characterId = :characterId")
  void deleteByCharacterId(@Param("characterId") Long characterId);
}
