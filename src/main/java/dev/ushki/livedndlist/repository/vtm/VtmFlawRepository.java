package dev.ushki.livedndlist.repository.vtm;

import dev.ushki.livedndlist.entity.vtm.VtmFlaw;
import dev.ushki.livedndlist.enums.TraitCategory;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VtmFlawRepository extends JpaRepository<VtmFlaw, Long> {

  Optional<VtmFlaw> findByName(String name);

  List<VtmFlaw> findAllByOrderByNameAsc();

  List<VtmFlaw> findAllByCategoryOrderByNameAsc(TraitCategory category);
}
