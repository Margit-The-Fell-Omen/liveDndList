package dev.ushki.livedndlist.repository.vtm;

import dev.ushki.livedndlist.entity.vtm.VtmMerit;
import dev.ushki.livedndlist.enums.TraitCategory;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VtmMeritRepository extends JpaRepository<VtmMerit, Long> {

  Optional<VtmMerit> findByName(String name);

  List<VtmMerit> findAllByOrderByNameAsc();

  List<VtmMerit> findAllByCategoryOrderByNameAsc(TraitCategory category);
}
