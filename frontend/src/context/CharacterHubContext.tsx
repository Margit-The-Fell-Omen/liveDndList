import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import {useCharacter} from './CharacterContext';
import {useVtm} from './VtmContext';
import {resolveDndSystem} from '@/utils/characters';
import {getRaceDisplayName} from '@/utils/races';
import type {CharacterHubContextType, CharacterRef} from '@/types';

const CharacterHubContext = createContext<CharacterHubContextType | undefined>(undefined);

interface CharacterHubProviderProps {
  children: ReactNode;
}

/**
 * Unifies the two character partitions for navigation. D&D and VTM keep their own
 * contexts and payloads; this provider only combines their identities and guarantees
 * that at most one system is selected at a time.
 */
export function CharacterHubProvider({children}: CharacterHubProviderProps) {
  const dnd = useCharacter();
  const vtm = useVtm();

  const dndRefs = useMemo<CharacterRef[]>(() => dnd.characters.map(character => {
    const system = resolveDndSystem(dnd.races, character.characterType, character.raceKey);
    const metaParts = [
      getRaceDisplayName(dnd.races, character.raceKey),
      character.classDisplay,
    ].filter(Boolean);

    return {
      key: `dnd-${character.id}`,
      system,
      id: character.id,
      name: character.name,
      meta: metaParts.join(' • ') || `Level ${character.totalLevel}`,
      updatedAt: character.updatedAt,
    };
  }), [dnd.characters, dnd.races]);

  const chronicleTitles = useMemo(
      () => new Map(vtm.chronicles.map(chronicle => [chronicle.id, chronicle.title])),
      [vtm.chronicles],
  );

  const vtmRefs = useMemo<CharacterRef[]>(() => vtm.characters.map(character => {
    const metaParts = [character.clanName, character.predatorTypeName].filter(Boolean);

    return {
      key: `vtm-${character.id}`,
      system: 'VTM5',
      id: character.id,
      name: character.name,
      meta: metaParts.join(' • ') || 'Vampire',
      updatedAt: character.updatedAt,
      chronicleId: character.chronicleId,
      chronicleTitle: chronicleTitles.get(character.chronicleId),
    };
  }), [vtm.characters, chronicleTitles]);

  const characters = useMemo(() => [...dndRefs, ...vtmRefs].sort((left, right) => {
    const leftUpdated = left.updatedAt ?? '';
    const rightUpdated = right.updatedAt ?? '';
    if (leftUpdated !== rightUpdated) {
      return rightUpdated.localeCompare(leftUpdated);
    }
    return left.name.localeCompare(right.name);
  }), [dndRefs, vtmRefs]);

  const dndActive = useMemo<CharacterRef | null>(() => {
    const current = dnd.currentCharacter;
    if (!current) return null;

    const fromList = characters.find(
        character => character.system !== 'VTM5' && character.id === current.id);
    if (fromList) return fromList;

    return {
      key: `dnd-${current.id}`,
      system: resolveDndSystem(dnd.races, current.characterType, current.raceKey),
      id: current.id,
      name: current.name,
      meta: getRaceDisplayName(dnd.races, current.raceKey) || 'D&D character',
      updatedAt: current.updatedAt,
    };
  }, [dnd.currentCharacter, dnd.races, characters]);

  const vtmActive = useMemo<CharacterRef | null>(() => {
    const current = vtm.currentCharacter;
    if (!current) return null;

    const fromList = characters.find(
        character => character.system === 'VTM5' && character.id === current.id);
    if (fromList) return fromList;

    const metaParts = [current.clanName, current.predatorTypeName].filter(Boolean);
    return {
      key: `vtm-${current.id}`,
      system: 'VTM5',
      id: current.id,
      name: current.name,
      meta: metaParts.join(' • ') || 'Vampire',
      updatedAt: current.updatedAt,
      chronicleId: current.chronicleId,
      chronicleTitle: chronicleTitles.get(current.chronicleId),
    };
  }, [vtm.currentCharacter, characters, chronicleTitles]);

  const previousDndId = useRef<number | null>(null);
  const previousVtmId = useRef<number | null>(null);

  // Creation flows set their own context's current character without going through
  // select(); these effects keep the two partitions mutually exclusive there too.
  useEffect(() => {
    const currentId = dnd.currentCharacter?.id ?? null;
    if (currentId !== null && currentId !== previousDndId.current) {
      vtm.clearCurrent();
    }
    previousDndId.current = currentId;
  }, [dnd.currentCharacter?.id, vtm.clearCurrent]);

  useEffect(() => {
    const currentId = vtm.currentCharacter?.id ?? null;
    if (currentId !== null && currentId !== previousVtmId.current) {
      dnd.clearCurrent();
    }
    previousVtmId.current = currentId;
  }, [vtm.currentCharacter?.id, dnd.clearCurrent]);

  const select = useCallback((character: CharacterRef): void => {
    if (character.system === 'VTM5') {
      dnd.clearCurrent();
      vtm.selectCharacter(character.id);
      return;
    }

    vtm.clearCurrent();
    void dnd.selectCharacter(character.id);
  }, [dnd.clearCurrent, dnd.selectCharacter, vtm.clearCurrent, vtm.selectCharacter]);

  const clearSelection = useCallback((): void => {
    dnd.clearCurrent();
    vtm.clearCurrent();
  }, [dnd.clearCurrent, vtm.clearCurrent]);

  const deleteCharacter = useCallback(async (character: CharacterRef): Promise<void> => {
    if (character.system === 'VTM5') {
      const target = vtm.characters.find(candidate => candidate.id === character.id);
      if (target) {
        await vtm.deleteCharacter(target);
      }
      return;
    }

    await dnd.deleteCharacter(character.id);
  }, [dnd.deleteCharacter, vtm.characters, vtm.deleteCharacter]);

  const active = vtmActive ?? dndActive;
  const loading = dnd.loading || vtm.loading;

  const value = useMemo<CharacterHubContextType>(() => ({
    characters,
    active,
    loading,
    select,
    clearSelection,
    deleteCharacter,
  }), [characters, active, loading, select, clearSelection, deleteCharacter]);

  return (
    <CharacterHubContext.Provider value={value}>
      {children}
    </CharacterHubContext.Provider>
  );
}

export function useCharacterHub(): CharacterHubContextType {
  const context = useContext(CharacterHubContext);
  if (!context) {
    throw new Error('useCharacterHub must be used within a CharacterHubProvider');
  }
  return context;
}
