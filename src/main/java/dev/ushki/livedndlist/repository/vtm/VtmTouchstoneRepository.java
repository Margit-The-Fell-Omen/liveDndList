package dev.ushki.livedndlist.repository.vtm;

import dev.ushki.livedndlist.entity.vtm.VtmTouchstone;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VtmTouchstoneRepository extends JpaRepository<VtmTouchstone, Long> {

  List<VtmTouchstone> findByCharacterId(Long characterId);

  void deleteByCharacterId(Long characterId);
}
