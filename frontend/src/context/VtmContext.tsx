import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {vtmApi} from '@/services/api';
import {useAuth} from './AuthContext';
import type {
  VtmCharacter,
  VtmCharacterRequest,
  VtmChronicle,
  VtmChronicleRequest,
  VtmChronicleSummary,
  VtmClan,
  VtmDiscipline,
  VtmDisciplineAssignmentRequest,
  VtmFlaw,
  VtmFlawAssignmentRequest,
  VtmMerit,
  VtmMeritAssignmentRequest,
  VtmMortalMaskRequest,
  VtmPredatorType,
  VtmTouchstoneRequest,
} from '@/types';

interface VtmContextType {
  chronicles: VtmChronicleSummary[];
  characters: VtmCharacter[];
  clans: VtmClan[];
  disciplines: VtmDiscipline[];
  predatorTypes: VtmPredatorType[];
  merits: VtmMerit[];
  flaws: VtmFlaw[];
  currentCharacter: VtmCharacter | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  selectCharacter: (id: number) => void;
  clearCurrent: () => void;
  createChronicle: (data: VtmChronicleRequest) => Promise<VtmChronicle>;
  createCharacter: (chronicleId: number, data: VtmCharacterRequest) => Promise<VtmCharacter>;
  updateCharacter: (patch: Partial<VtmCharacterRequest>) => Promise<void>;
  deleteCharacter: (character: VtmCharacter) => Promise<void>;
  assignDiscipline: (request: VtmDisciplineAssignmentRequest) => Promise<void>;
  updateDisciplineDots: (disciplineId: number, dots: number) => Promise<void>;
  removeDiscipline: (disciplineId: number) => Promise<void>;
  saveMask: (data: VtmMortalMaskRequest) => Promise<void>;
  deleteMask: () => Promise<void>;
  addMerit: (request: VtmMeritAssignmentRequest) => Promise<void>;
  removeMerit: (meritId: number) => Promise<void>;
  addFlaw: (request: VtmFlawAssignmentRequest) => Promise<void>;
  removeFlaw: (flawId: number) => Promise<void>;
  addTouchstone: (request: VtmTouchstoneRequest) => Promise<void>;
  removeTouchstone: (touchstoneId: number) => Promise<void>;
  clearError: () => void;
}

const VtmContext = createContext<VtmContextType | undefined>(undefined);

const CHARACTER_PAGE_SIZE = 200;

export function VtmProvider({children}: { children: ReactNode }) {
  const {isAuthenticated} = useAuth();

  const [chronicles, setChronicles] = useState<VtmChronicleSummary[]>([]);
  const [characters, setCharacters] = useState<VtmCharacter[]>([]);
  const [clans, setClans] = useState<VtmClan[]>([]);
  const [disciplines, setDisciplines] = useState<VtmDiscipline[]>([]);
  const [predatorTypes, setPredatorTypes] = useState<VtmPredatorType[]>([]);
  const [merits, setMerits] = useState<VtmMerit[]>([]);
  const [flaws, setFlaws] = useState<VtmFlaw[]>([]);
  const [currentCharacter, setCurrentCharacter] = useState<VtmCharacter | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async (): Promise<void> => {
    const [clansData, disciplinesData, predatorTypesData, meritsData, flawsData] =
        await Promise.all([
          vtmApi.getClans(),
          vtmApi.getDisciplines(),
          vtmApi.getPredatorTypes(),
          vtmApi.getMerits(),
          vtmApi.getFlaws(),
        ]);
    setClans(clansData);
    setDisciplines(disciplinesData);
    setPredatorTypes(predatorTypesData);
    setMerits(meritsData);
    setFlaws(flawsData);
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const chroniclePage = await vtmApi.listChronicles({sort: 'updatedAt,desc', size: 100});
      setChronicles(chroniclePage.content);

      const perChronicle = await Promise.all(
          chroniclePage.content.map(chronicle =>
              vtmApi.listCharacters(chronicle.id, {size: CHARACTER_PAGE_SIZE})
          ),
      );
      setCharacters(perChronicle.flatMap(page => page.content));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load VtM data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setChronicles([]);
      setCharacters([]);
      setClans([]);
      setDisciplines([]);
      setPredatorTypes([]);
      setMerits([]);
      setFlaws([]);
      setCurrentCharacter(null);
      return;
    }
    (async () => {
      setLoading(true);
      try {
        await Promise.all([loadCatalog(), refresh()]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load VtM data.');
      } finally {
        setLoading(false);
      }
    })();
  }, [isAuthenticated, loadCatalog, refresh]);

  const mergeCharacter = useCallback((updated: VtmCharacter) => {
    setCurrentCharacter(prev => (prev && prev.id === updated.id ? updated : prev));
    setCharacters(prev => {
      const exists = prev.some(c => c.id === updated.id);
      if (!exists) return [...prev, updated];
      return prev.map(c => (c.id === updated.id ? updated : c));
    });
  }, []);

  const selectCharacter = useCallback((id: number) => {
    const found = characters.find(c => c.id === id);
    if (found) setCurrentCharacter(found);
  }, [characters]);

  const clearCurrent = useCallback(() => setCurrentCharacter(null), []);

  const createChronicle = useCallback(async (data: VtmChronicleRequest): Promise<VtmChronicle> => {
    setSaving(true);
    try {
      const created = await vtmApi.createChronicle(data);
      await refresh();
      return created;
    } finally {
      setSaving(false);
    }
  }, [refresh]);

  const createCharacter = useCallback(async (
      chronicleId: number,
      data: VtmCharacterRequest,
  ): Promise<VtmCharacter> => {
    setSaving(true);
    try {
      const created = await vtmApi.createCharacter(chronicleId, data);
      await refresh();
      setCurrentCharacter(created);
      return created;
    } finally {
      setSaving(false);
    }
  }, [refresh]);

  const updateCharacter = useCallback(async (
      patch: Partial<VtmCharacterRequest>,
  ): Promise<void> => {
    if (!currentCharacter) return;
    const merged: VtmCharacterRequest = {
      clanId: currentCharacter.clanId!,
      predatorTypeId: currentCharacter.predatorTypeId!,
      name: currentCharacter.name,
      concept: currentCharacter.concept,
      ambition: currentCharacter.ambition,
      desire: currentCharacter.desire,
      generation: currentCharacter.generation,
      humanity: currentCharacter.humanity,
      bloodPotency: currentCharacter.bloodPotency,
      sire: currentCharacter.sire,
      experience: currentCharacter.experience,
      health: currentCharacter.health,
      willpower: currentCharacter.willpower,
      hunger: currentCharacter.hunger,
      bloodSurge: currentCharacter.bloodSurge,
      bloodSeverity: currentCharacter.bloodSeverity,
      feedingPenalty: currentCharacter.feedingPenalty,
      powerBonus: currentCharacter.powerBonus,
      mendAmount: currentCharacter.mendAmount,
      rouseReroll: currentCharacter.rouseReroll,
      attributes: currentCharacter.attributes,
      skills: currentCharacter.skills,
      merits: currentCharacter.merits?.map(m => ({
        meritId: m.meritId, dots: m.dots, details: m.details,
      })),
      flaws: currentCharacter.flaws?.map(f => ({
        flawId: f.flawId, dots: f.dots, details: f.details,
      })),
      touchstones: currentCharacter.touchstones?.map(t => ({
        name: t.name, conviction: t.conviction, description: t.description,
      })),
      ...patch,
    };
    setSaving(true);
    try {
      const updated = await vtmApi.updateCharacter(
          currentCharacter.chronicleId, currentCharacter.id, merged);
      mergeCharacter(updated);
    } finally {
      setSaving(false);
    }
  }, [currentCharacter, mergeCharacter]);

  const addMerit = useCallback(async (request: VtmMeritAssignmentRequest): Promise<void> => {
    if (!currentCharacter) return;
    const existing = (currentCharacter.merits ?? [])
        .filter(m => m.meritId !== request.meritId)
        .map(m => ({meritId: m.meritId, dots: m.dots, details: m.details}));
    await updateCharacter({merits: [...existing, request]});
  }, [currentCharacter, updateCharacter]);

  const removeMerit = useCallback(async (meritId: number): Promise<void> => {
    if (!currentCharacter) return;
    const remaining = (currentCharacter.merits ?? [])
        .filter(m => m.meritId !== meritId)
        .map(m => ({meritId: m.meritId, dots: m.dots, details: m.details}));
    await updateCharacter({merits: remaining});
  }, [currentCharacter, updateCharacter]);

  const addFlaw = useCallback(async (request: VtmFlawAssignmentRequest): Promise<void> => {
    if (!currentCharacter) return;
    const existing = (currentCharacter.flaws ?? [])
        .filter(f => f.flawId !== request.flawId)
        .map(f => ({flawId: f.flawId, dots: f.dots, details: f.details}));
    await updateCharacter({flaws: [...existing, request]});
  }, [currentCharacter, updateCharacter]);

  const removeFlaw = useCallback(async (flawId: number): Promise<void> => {
    if (!currentCharacter) return;
    const remaining = (currentCharacter.flaws ?? [])
        .filter(f => f.flawId !== flawId)
        .map(f => ({flawId: f.flawId, dots: f.dots, details: f.details}));
    await updateCharacter({flaws: remaining});
  }, [currentCharacter, updateCharacter]);

  const addTouchstone = useCallback(async (request: VtmTouchstoneRequest): Promise<void> => {
    if (!currentCharacter) return;
    const existing = (currentCharacter.touchstones ?? [])
        .map(t => ({name: t.name, conviction: t.conviction, description: t.description}));
    await updateCharacter({touchstones: [...existing, request]});
  }, [currentCharacter, updateCharacter]);

  const removeTouchstone = useCallback(async (touchstoneId: number): Promise<void> => {
    if (!currentCharacter) return;
    const remaining = (currentCharacter.touchstones ?? [])
        .filter(t => t.id !== touchstoneId)
        .map(t => ({name: t.name, conviction: t.conviction, description: t.description}));
    await updateCharacter({touchstones: remaining});
  }, [currentCharacter, updateCharacter]);

  const deleteCharacter = useCallback(async (character: VtmCharacter): Promise<void> => {
    setSaving(true);
    try {
      await vtmApi.deleteCharacter(character.chronicleId, character.id);
      setCurrentCharacter(prev => (prev && prev.id === character.id ? null : prev));
      await refresh();
    } finally {
      setSaving(false);
    }
  }, [refresh]);

  const assignDiscipline = useCallback(async (
      request: VtmDisciplineAssignmentRequest,
  ): Promise<void> => {
    if (!currentCharacter) return;
    setSaving(true);
    try {
      const updated = await vtmApi.assignDiscipline(
          currentCharacter.chronicleId, currentCharacter.id, request);
      mergeCharacter(updated);
    } finally {
      setSaving(false);
    }
  }, [currentCharacter, mergeCharacter]);

  const updateDisciplineDots = useCallback(async (
      disciplineId: number,
      dots: number,
  ): Promise<void> => {
    if (!currentCharacter) return;
    setSaving(true);
    try {
      const updated = await vtmApi.updateDisciplineDots(
          currentCharacter.chronicleId, currentCharacter.id, disciplineId, {dots});
      mergeCharacter(updated);
    } finally {
      setSaving(false);
    }
  }, [currentCharacter, mergeCharacter]);

  const removeDiscipline = useCallback(async (disciplineId: number): Promise<void> => {
    if (!currentCharacter) return;
    setSaving(true);
    try {
      await vtmApi.removeDiscipline(
          currentCharacter.chronicleId, currentCharacter.id, disciplineId);
      const updated = await vtmApi.getCharacter(
          currentCharacter.chronicleId, currentCharacter.id);
      mergeCharacter(updated);
    } finally {
      setSaving(false);
    }
  }, [currentCharacter, mergeCharacter]);

  const saveMask = useCallback(async (data: VtmMortalMaskRequest): Promise<void> => {
    if (!currentCharacter) return;
    setSaving(true);
    try {
      const mask = await vtmApi.saveMask(
          currentCharacter.chronicleId, currentCharacter.id, data);
      mergeCharacter({...currentCharacter, mask});
    } finally {
      setSaving(false);
    }
  }, [currentCharacter, mergeCharacter]);

  const deleteMask = useCallback(async (): Promise<void> => {
    if (!currentCharacter) return;
    setSaving(true);
    try {
      await vtmApi.deleteMask(currentCharacter.chronicleId, currentCharacter.id);
      mergeCharacter({...currentCharacter, mask: null});
    } finally {
      setSaving(false);
    }
  }, [currentCharacter, mergeCharacter]);

  const value: VtmContextType = {
    chronicles,
    characters,
    clans,
    disciplines,
    predatorTypes,
    merits,
    flaws,
    currentCharacter,
    loading,
    saving,
    error,
    refresh,
    selectCharacter,
    clearCurrent,
    createChronicle,
    createCharacter,
    updateCharacter,
    deleteCharacter,
    assignDiscipline,
    updateDisciplineDots,
    removeDiscipline,
    saveMask,
    deleteMask,
    addMerit,
    removeMerit,
    addFlaw,
    removeFlaw,
    addTouchstone,
    removeTouchstone,
    clearError: () => setError(null),
  };

  return <VtmContext.Provider value={value}>{children}</VtmContext.Provider>;
}

export function useVtm(): VtmContextType {
  const context = useContext(VtmContext);
  if (!context) throw new Error('useVtm must be used within a VtmProvider');
  return context;
}