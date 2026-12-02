import {createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {charactersApi, equipmentApi, referenceDataApi} from '@/services/api';
import {useAuth} from './AuthContext';
import type {
  Background,
  Character,
  CharacterClass,
  CharacterContextType,
  CharacterCreateRequest,
  CharacterSummary,
  CharacterUpdateRequest,
  DndFeat,
  EquipmentData,
  Race,
} from '@/types';

const CharacterContext = createContext<CharacterContextType | undefined>(undefined);

interface CharacterProviderProps {
  children: ReactNode;
}

export function CharacterProvider({children}: CharacterProviderProps) {
  const {isAuthenticated} = useAuth();
  const [characters, setCharacters] = useState<CharacterSummary[]>([]);
  const [currentCharacter, setCurrentCharacter] = useState<Character | null>(null);
  const [races, setRaces] = useState<Race[]>([]);
  const [classes, setClasses] = useState<CharacterClass[]>([]);
  const [backgrounds, setBackgrounds] = useState<Background[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feats, setFeats] = useState<DndFeat[]>([]);
  const selectionRequestRef = useRef(0);

  const fetchReferenceData = useCallback(async (): Promise<void> => {
    try {
      const [racesData, classesData, backgroundsData, featsData] = await Promise.all([
        referenceDataApi.getRaces(),
        referenceDataApi.getClasses(),
        referenceDataApi.getBackgrounds(),
        referenceDataApi.getFeats(),
      ]);
      setRaces(racesData);
      setClasses(classesData);
      setBackgrounds(backgroundsData);
      setFeats(featsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load game data.');
    }
  }, []);

  const fetchCharacters = useCallback(async (): Promise<void> => {
    if (!isAuthenticated) return;
    try {
      const page = await charactersApi.getSummaries({sort: 'updatedAt,desc'});
      setCharacters(page.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch characters.');
    }
  }, [isAuthenticated]);

  const selectCharacter = useCallback(async (id: number): Promise<void> => {
    const requestId = ++selectionRequestRef.current;
    setLoading(true);
    try {
      const character = await charactersApi.getById(id);
      if (selectionRequestRef.current !== requestId) return;
      setCurrentCharacter(character);
    } catch (err) {
      if (selectionRequestRef.current === requestId) {
        setError(err instanceof Error ? err.message : 'Failed to load character.');
      }
    } finally {
      if (selectionRequestRef.current === requestId) {
        setLoading(false);
      }
    }
  }, []);

  const clearCurrent = useCallback((): void => {
    // Invalidate any in-flight selection so a late response cannot resurrect a character.
    selectionRequestRef.current += 1;
    setCurrentCharacter(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchReferenceData(), fetchCharacters()]);
        setLoading(false);
      };
      loadData();
    } else {
      selectionRequestRef.current += 1;
      setCharacters([]);
      setCurrentCharacter(null);
      setRaces([]);
      setClasses([]);
      setFeats([]);
      setBackgrounds([]);
      setLoading(false);
    }
  }, [isAuthenticated, fetchReferenceData, fetchCharacters]);

  // ── Core character helpers ──────────────────────────────────

  const setAndMergeCurrentCharacter = (updatedChar: Partial<Character>) => {
    setCurrentCharacter(prev => {
      if (!prev) return updatedChar as Character;
      return {
        ...prev,
        ...updatedChar,
        skills: updatedChar.skills ?? prev.skills,
        equipment: updatedChar.equipment ?? prev.equipment,
        spells: updatedChar.spells ?? prev.spells,
        savingThrowProficiencies: updatedChar.savingThrowProficiencies ?? prev.savingThrowProficiencies,
        classesInfo: updatedChar.classesInfo ?? prev.classesInfo,
        features: updatedChar.features ?? prev.features,
        customFeatures: updatedChar.customFeatures ?? prev.customFeatures,
        pendingChoices: updatedChar.pendingChoices ?? prev.pendingChoices,
        resources: updatedChar.resources ?? prev.resources,
        proficiencies: updatedChar.proficiencies ?? prev.proficiencies,
      };
    });

    setCharacters(prev =>
        prev.map(summary =>
            summary.id === updatedChar.id
                ? {
                  ...summary,
                  name: updatedChar.name ?? summary.name,
                  raceKey: updatedChar.raceKey ?? summary.raceKey,
                  totalLevel: updatedChar.totalLevel ?? summary.totalLevel,
                  currentHitPoints: updatedChar.currentHitPoints ?? summary.currentHitPoints,
                  maxHitPoints: updatedChar.maxHitPoints ?? summary.maxHitPoints,
                  portraitUrl: updatedChar.portraitUrl ?? summary.portraitUrl,
                  updatedAt: updatedChar.updatedAt ?? summary.updatedAt,
                }
                : summary
        )
    );
  };

  const refreshCurrentCharacter = async (): Promise<void> => {
    if (!currentCharacter) return;
    const fresh = await charactersApi.getById(currentCharacter.id);
    setAndMergeCurrentCharacter(fresh);
  };

  // ── CRUD ────────────────────────────────────────────────────

  const createCharacter = async (data: CharacterCreateRequest): Promise<Character> => {
    setSaving(true);
    try {
      const newChar = await charactersApi.create(data);
      await fetchCharacters();
      await selectCharacter(newChar.id);
      return newChar;
    } finally {
      setSaving(false);
    }
  };

  const updateCharacter = async (id: number, data: CharacterUpdateRequest): Promise<Character> => {
    setSaving(true);
    try {
      const updatedChar = await charactersApi.update(id, data);
      setAndMergeCurrentCharacter(updatedChar);
      return updatedChar;
    } finally {
      setSaving(false);
    }
  };

  const deleteCharacter = async (id: number): Promise<void> => {
    await charactersApi.delete(id);
    if (currentCharacter?.id === id) clearCurrent();
    await fetchCharacters();
  };

  // ── Equipment ───────────────────────────────────────────────

  const addEquipment = async (data: EquipmentData): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.addEquipment(currentCharacter.id, data);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const removeEquipment = async (itemId: number): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.removeEquipment(currentCharacter.id, itemId);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const updateEquipment = async (itemId: number, data: EquipmentData): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await equipmentApi.update(itemId, data);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const toggleEquipmentEquipped = async (itemId: number): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    const item = currentCharacter.equipment.find(i => i.id === itemId);
    if (!item) throw new Error('Equipment item not found.');

    await updateEquipment(itemId, {
      name: item.name,
      description: item.description,
      quantity: item.quantity,
      weight: item.weight,
      type: item.type,
      equipped: !item.equipped,
      damage: item.damage,
      damageType: item.damageType,
      properties: item.properties,
    });
  };

  // ── Spells ──────────────────────────────────────────────────

  const addSpellToCharacter = async (spellId: number): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.addSpell(currentCharacter.id, spellId);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const removeSpellFromCharacter = async (spellId: number): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.removeSpell(currentCharacter.id, spellId);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  // ── Choices ─────────────────────────────────────────────────

  const submitChoice = async (
      characterFeatureId: number,
      choiceKey: string,
      selectedValues: unknown[]
  ): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.submitChoice(
          currentCharacter.id,
          characterFeatureId,
          choiceKey,
          selectedValues
      );
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const clearChoice = async (
      characterFeatureId: number,
      choiceKey: string
  ): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.clearChoice(currentCharacter.id, characterFeatureId, choiceKey);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  // ── Custom features ─────────────────────────────────────────

  const createCustomFeature = async (name: string, description?: string): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.createCustomFeature(currentCharacter.id, {name, description});
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const updateCustomFeature = async (
      id: number,
      name: string,
      description?: string
  ): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.updateCustomFeature(currentCharacter.id, id, {name, description});
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  const deleteCustomFeature = async (id: number): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.deleteCustomFeature(currentCharacter.id, id);
      await refreshCurrentCharacter();
    } finally {
      setSaving(false);
    }
  };

  // ── Resources ────────────────────────────────────────────────

  const adjustResource = async (resourceKey: string, delta: number): Promise<void> => {
    if (!currentCharacter) throw new Error('No character selected.');
    setSaving(true);
    try {
      await charactersApi.adjustResource(currentCharacter.id, resourceKey, delta);
      // Optimistic local update — avoid full pipeline refresh for simple spend/restore
      setCurrentCharacter(prev => {
        if (!prev) return null;
        return {
          ...prev,
          resources: prev.resources.map(r =>
              r.resourceKey === resourceKey
                  ? {
                    ...r,
                    currentUses: Math.max(0, Math.min(r.maxUses, r.currentUses + delta)),
                  }
                  : r
          ),
        };
      });
    } finally {
      setSaving(false);
    }
  };

  const value: CharacterContextType = {
    characters,
    currentCharacter,
    loading,
    saving,
    error,
    races,
    feats,
    classes,
    backgrounds,
    fetchCharacters,
    fetchReferenceData,
    selectCharacter,
    clearCurrent,
    createCharacter,
    updateCharacter,
    deleteCharacter,
    clearError: () => setError(null),
    addEquipment,
    updateEquipment,
    toggleEquipmentEquipped,
    removeEquipment,
    addSpellToCharacter,
    removeSpellFromCharacter,
    submitChoice,
    clearChoice,
    createCustomFeature,
    updateCustomFeature,
    deleteCustomFeature,
    adjustResource,
  };

  return <CharacterContext.Provider value={value}>{children}</CharacterContext.Provider>;
}

export function useCharacter(): CharacterContextType {
  const context = useContext(CharacterContext);
  if (!context) throw new Error('useCharacter must be used within a CharacterProvider');
  return context;
}
