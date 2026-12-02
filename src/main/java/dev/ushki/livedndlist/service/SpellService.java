package dev.ushki.livedndlist.service;

import dev.ushki.livedndlist.cache.CacheManager;
import dev.ushki.livedndlist.cache.CompositeKey;
import dev.ushki.livedndlist.dto.dnd.request.SpellRequest;
import dev.ushki.livedndlist.dto.dnd.response.SpellResponse;
import dev.ushki.livedndlist.dto.response.PageResponse;
import dev.ushki.livedndlist.entity.dndCharacter.Spell;
import dev.ushki.livedndlist.enums.SpellSchool;
import dev.ushki.livedndlist.exceptions.DuplicateResourceException;
import dev.ushki.livedndlist.exceptions.ResourceNotFoundException;
import dev.ushki.livedndlist.mapper.SpellMapper;
import dev.ushki.livedndlist.repository.SpellRepository;
import java.util.List;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SpellService {

  private static final String SPELL_STRING = "Spells";

  private final SpellRepository spellRepository;
  private final SpellMapper spellMapper;
  private final CacheManager cacheManager;

  public PageResponse<SpellResponse> getAllSpells(
      SpellSchool school,
      Integer minLevel,
      Integer maxLevel,
      Boolean ritual,
      String search,
      Boolean concentration,
      Pageable pageable) {

    CompositeKey key = new CompositeKey(school, minLevel, maxLevel, ritual, concentration, search,
        pageable.getPageNumber(), pageable.getPageSize(), pageable.getSort().toString());

    return cacheManager.get(SPELL_STRING, key, () -> {

      Page<Spell> spellPage;
      if (search == null) {
        spellPage = spellRepository.findAll(pageable);
      } else {
        spellPage = spellRepository.findByNameContainingIgnoreCase(search, pageable);
      }

      Page<SpellResponse> responsePage = spellPage.map(spellMapper::toResponse);

      Stream<SpellResponse> stream = responsePage.stream();
      if (school != null) {
        stream = stream.filter(s -> s.getSchool() == school);
      }
      if (minLevel != null) {
        stream = stream.filter(s -> s.getLevel() >= minLevel);
      }
      if (maxLevel != null) {
        stream = stream.filter(s -> s.getLevel() <= maxLevel);
      }
      if (ritual != null) {
        stream = stream.filter(s -> s.isRitual() == ritual);
      }
      if (concentration != null) {
        stream = stream.filter(s -> s.isConcentration() == concentration);
      }

      List<SpellResponse> filteredContent = stream.toList();

      return PageResponse.<SpellResponse>builder()
          .content(filteredContent)
          .pageNumber(spellPage.getNumber())
          .pageSize(spellPage.getSize())
          .totalElements(spellPage.getTotalElements())
          .totalPages(spellPage.getTotalPages())
          .first(spellPage.isFirst())
          .last(spellPage.isLast())
          .empty(filteredContent.isEmpty())
          .build();
    });


  }

  public SpellResponse getById(Long id) {
    CompositeKey key = new CompositeKey("byId", id);

    return cacheManager.get(SPELL_STRING, key, () -> {
      Spell spell = spellRepository.findById(id)
          .orElseThrow(() -> new ResourceNotFoundException("Spell", "id", id));
      return spellMapper.toResponse(spell);
    });
  }

  public List<SpellResponse> searchByName(String name, SpellSchool school, Integer maxLevel,
      Pageable pageable) {
    CompositeKey key = new CompositeKey("search", name, school, maxLevel);

    return cacheManager.get(SPELL_STRING, key, () -> {
      Page<Spell> spells = spellRepository.findByNameContainingIgnoreCase(name, pageable);

      Stream<Spell> stream = spells.stream();

      if (school != null) {
        stream = stream.filter(s -> s.getSchool() == school);
      }
      if (maxLevel != null) {
        stream = stream.filter(s -> s.getLevel() <= maxLevel);
      }

      return stream
          .map(spellMapper::toResponse)
          .toList();
    });
  }

  @Transactional
  public SpellResponse create(SpellRequest request) {
    if (spellRepository.existsByName(request.getName())) {
      throw new DuplicateResourceException("Spell with this name already exists");
    }

    Spell spell = spellMapper.toEntity(request);
    Spell savedSpell = spellRepository.save(spell);
    log.info("Spell '{}' created", savedSpell.getName());

    cacheManager.invalidateByPrefix(SPELL_STRING);

    return spellMapper.toResponse(savedSpell);
  }

  @Transactional
  public SpellResponse update(Long id, SpellRequest request) {
    Spell spell = spellRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Spell", "id", id));

    spellMapper.updateEntity(spell, request);
    Spell savedSpell = spellRepository.save(spell);
    log.info("Spell '{}' updated", savedSpell.getName());

    cacheManager.invalidateByPrefix(SPELL_STRING);

    return spellMapper.toResponse(savedSpell);
  }

  @Transactional
  public void delete(Long id) {
    if (!spellRepository.existsById(id)) {
      throw new ResourceNotFoundException("Spell", "id", id);
    }
    spellRepository.deleteById(id);
    log.info("Spell deleted: {}", id);

    cacheManager.invalidateByPrefix(SPELL_STRING);
  }

  @Transactional
  public List<SpellResponse> createBulk(List<SpellRequest> requests) {
    List<Spell> spellsToSave = requests.stream()
        .map(request -> {
          if (spellRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException(
                "Spell with name '" + request.getName() + "' already exists");
          }
          return spellMapper.toEntity(request);
        })
        .toList();

    List<Spell> savedSpells = spellRepository.saveAll(spellsToSave);
    log.info("Bulk created {} spells", savedSpells.size());

    cacheManager.invalidateByPrefix(SPELL_STRING);

    return savedSpells.stream()
        .map(spellMapper::toResponse)
        .toList();
  }

}
