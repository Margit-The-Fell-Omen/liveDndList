package dev.ushki.livedndlist.service.dnd;

import dev.ushki.livedndlist.dto.dnd.seed.DndSpellSeed;
import dev.ushki.livedndlist.entity.dndCharacter.Spell;
import dev.ushki.livedndlist.mapper.SpellMapper;
import dev.ushki.livedndlist.repository.SpellRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds a spell from the bundled local spell catalog.
 */
@Service
@RequiredArgsConstructor
public class DndSpellSeeder {

  private final SpellRepository spellRepository;
  private final SpellMapper spellMapper;

  @Transactional
  public void seed(DndSpellSeed seed) {
    if (seed == null || seed.getName() == null || seed.getName().isBlank()) {
      return;
    }

    Spell mapped = spellMapper.toEntity(seed);
    Spell spell = spellRepository.findByName(seed.getName()).orElseGet(Spell::new);
    spell.setName(mapped.getName());
    spell.setLevel(mapped.getLevel());
    spell.setSchool(mapped.getSchool());
    spell.setCastingTime(mapped.getCastingTime());
    spell.setRange(mapped.getRange());
    spell.setComponents(mapped.getComponents());
    spell.setDuration(mapped.getDuration());
    spell.setConcentration(mapped.isConcentration());
    spell.setRitual(mapped.isRitual());
    spell.setDescription(mapped.getDescription());
    spell.setHigherLevels(mapped.getHigherLevels());
    spellRepository.save(spell);
  }
}
