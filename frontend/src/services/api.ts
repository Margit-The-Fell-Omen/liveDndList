import type {
  AuthResponse,
  Background,
  Character,
  CharacterClass,
  CharacterCreateRequest,
  CharacterSummary,
  CharacterUpdateRequest,
  PublicCharacterResponse,
  ShareLinkResponse,
  CustomFeatureResponse,
  DndFeat,
  EquipmentData,
  EquipmentResponse,
  LoginCredentials,
  PageResponse,
  Race,
  RegisterData,
  SpellResponse,
  SpellSchool,
  User,
  VtmCharacter,
  VtmCharacterRequest,
  VtmChronicle,
  VtmChronicleRequest,
  VtmChronicleStatus,
  VtmChronicleSummary,
  VtmClan,
  VtmDiscipline,
  VtmDisciplineAssignmentRequest,
  VtmDisciplineType,
  VtmDotsUpdateRequest,
  VtmMortalMask,
  VtmMortalMaskRequest,
  VtmFlaw,
  VtmMerit,
  VtmPower,
  VtmPredatorType,
  VtmAddColumnRequest,
  VtmBackupInfo,
  VtmCreateTableRequest,
  VtmEditColumnRequest,
  VtmQueryInfo,
  VtmQueryRequest,
  VtmQueryResult,
  VtmRowMutationRequest,
  VtmTableData,
  VtmTableSummary,
  TraitCategory,
} from '@/types';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAuthSession
} from '@/utils/authStorage';

const API_BASE_URL = '/api/v1';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

function humanizeFieldName(field: string): string {
  return field
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_.]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, char => char.toUpperCase())
      .replace(/\bId\b/g, 'ID');
}

/**
 * Builds a user-readable message from an error response. Backend validation errors carry a
 * generic message ("Validation failed") plus a per-field map in `data`; include those field
 * messages so the UI can explain exactly what failed.
 */
function formatApiErrorMessage(errorData: unknown, fallback: string): string {
  if (!errorData || typeof errorData !== 'object') {
    return fallback;
  }

  const body = errorData as { message?: unknown; data?: unknown };
  const message = typeof body.message === 'string' && body.message.trim().length > 0
      ? body.message.trim()
      : '';

  // Only the validation handler pairs a generic message with a field -> message map.
  if (message !== 'Validation failed') {
    return message || fallback;
  }

  const details = body.data;
  if (!details || typeof details !== 'object' || Array.isArray(details)) {
    return message;
  }

  const fieldMessages = Object.entries(details as Record<string, unknown>)
      .filter(([, value]) => typeof value === 'string' && value.trim().length > 0)
      .map(([field, value]) => `${humanizeFieldName(field)}: ${(value as string).trim()}`);

  if (fieldMessages.length === 0) {
    return message;
  }

  return `${message}: ${fieldMessages.join('; ')}`;
}

interface BackendAuthData {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  user?: User;
}

let isRefreshing = false;
let pendingRequests: Array<(token: string) => void> = [];

function onRefreshSuccess(newToken: string) {
  pendingRequests.forEach((cb) => cb(newToken));
  pendingRequests = [];
}

async function attemptTokenRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({refreshToken}),
  });

  if (!response.ok) {
    return null;
  }

  const json: ApiResponse<BackendAuthData> = await response.json();

  if (!json.success || !json.data.accessToken) {
    return null;
  }

  setAuthSession(
      {
        accessToken: json.data.accessToken,
        refreshToken: json.data.refreshToken,
      },
  );

  return json.data.accessToken;
}

async function fetchWithAuth<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();

  const buildConfig = (t: string | null): RequestInit => ({
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(t && {Authorization: `Bearer ${t}`}),
      ...options.headers,
    },
  });

  const response = await fetch(`${API_BASE_URL}${endpoint}`, buildConfig(token));

  if (response.status === 401) {
    if (isRefreshing) {
      const newToken = await new Promise<string>((resolve, reject) => {
        pendingRequests.push((t) => (t ? resolve(t) : reject()));
      });
      const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, buildConfig(newToken));
      return parseResponse<T>(retryResponse);
    }

    isRefreshing = true;

    try {
      const newToken = await attemptTokenRefresh();

      if (!newToken) {
        clearAuthSession();
        window.location.href = '/auth';
        throw new Error('Session expired. Please log in again.');
      }

      onRefreshSuccess(newToken);
      const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, buildConfig(newToken));
      return parseResponse<T>(retryResponse);
    } finally {
      isRefreshing = false;
    }
  }

  return parseResponse<T>(response);
}

async function parseResponse<T>(
    response: Response,
    redirectOnUnauthorized = true,
): Promise<T> {
  if (response.status === 401) {
    if (redirectOnUnauthorized) {
      clearAuthSession();
      window.location.href = '/auth';
    }
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
        formatApiErrorMessage(errorData, `Request failed with status ${response.status}`));
  }

  if (response.status === 204) {
    return null as T;
  }

  const jsonResponse = await response.json();

  if (jsonResponse.success !== undefined && jsonResponse.data !== undefined) {
    if (!jsonResponse.success) {
      throw new Error(formatApiErrorMessage(jsonResponse, 'Request failed'));
    }
    return jsonResponse.data as T;
  }

  return jsonResponse as T;
}

async function fetchPublic<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  return parseResponse<T>(response, false);
}

async function fetchWithAuthBlob(endpoint: string): Promise<Blob> {
  const token = getAccessToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      ...(token && {Authorization: `Bearer ${token}`}),
    },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
        formatApiErrorMessage(errorData, `Request failed with status ${response.status}`));
  }
  return response.blob();
}

interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

const buildPageQuery = (params: PageParams): string => {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.append('page', params.page.toString());
  if (params.size !== undefined) query.append('size', params.size.toString());
  if (params.sort) query.append('sort', params.sort);
  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
};

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const errorResponse = await response.json().catch(() => ({}));
      throw new Error(formatApiErrorMessage(errorResponse, 'Login failed'));
    }

    const jsonResponse: ApiResponse<BackendAuthData> = await response.json();

    if (!jsonResponse.success) {
      throw new Error(formatApiErrorMessage(jsonResponse, 'Login failed'));
    }

    return {
      token: jsonResponse.data.accessToken,
      refreshToken: jsonResponse.data.refreshToken,
      user: jsonResponse.data.user!,
    };
  },

  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorResponse = await response.json().catch(() => ({}));
      throw new Error(formatApiErrorMessage(errorResponse, 'Registration failed'));
    }

    const jsonResponse: ApiResponse<BackendAuthData> = await response.json();

    if (!jsonResponse.success) {
      throw new Error(formatApiErrorMessage(jsonResponse, 'Registration failed'));
    }

    return {
      token: jsonResponse.data.accessToken,
      refreshToken: jsonResponse.data.refreshToken,
      user: jsonResponse.data.user!,
    };
  },

  logout: async (refreshToken?: string): Promise<void> => {
    const accessToken = getAccessToken();

    if (!accessToken) {
      return;
    }

    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(refreshToken ? {refreshToken} : {}),
    }).catch(() => {
    });
  },

  getCurrentUser: async (): Promise<User> => {
    return fetchWithAuth<User>('/users/me');
  },
};

export const referenceDataApi = {
  getRaces: async (): Promise<Race[]> => fetchWithAuth<Race[]>('/sync/races/list'),
  getClasses: async (): Promise<CharacterClass[]> => fetchWithAuth<CharacterClass[]>('/sync/classes/list'),
  getBackgrounds: async (): Promise<Background[]> => fetchWithAuth<Background[]>('/backgrounds/list'),
  getFeats: async (): Promise<DndFeat[]> => fetchWithAuth<DndFeat[]>('/sync/feat/list'),
};

export const charactersApi = {
  getSummaries: async (params: PageParams = {}): Promise<PageResponse<CharacterSummary>> =>
      fetchWithAuth<PageResponse<CharacterSummary>>(`/characters${buildPageQuery(params)}`),

  getAllFull: async (params: PageParams = {}): Promise<PageResponse<Character>> =>
      fetchWithAuth<PageResponse<Character>>(`/characters/mine${buildPageQuery(params)}`),

  getById: async (id: number): Promise<Character> =>
      fetchWithAuth<Character>(`/characters/${id}`),

  create: async (data: CharacterCreateRequest): Promise<Character> =>
      fetchWithAuth<Character>('/characters', {method: 'POST', body: JSON.stringify(data)}),

  update: async (id: number, data: CharacterUpdateRequest): Promise<Character> =>
      fetchWithAuth<Character>(`/characters/${id}`, {method: 'PUT', body: JSON.stringify(data)}),

  delete: async (id: number): Promise<void> =>
      fetchWithAuth<void>(`/characters/${id}`, {method: 'DELETE'}),

  addEquipment: async (characterId: number, data: EquipmentData): Promise<Character> =>
      fetchWithAuth<Character>(`/characters/${characterId}/equipment`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  removeEquipment: async (characterId: number, equipmentId: number): Promise<Character> =>
      fetchWithAuth<Character>(`/characters/${characterId}/equipment/${equipmentId}`, {
        method: 'DELETE',
      }),

  addSpell: async (characterId: number, spellId: number): Promise<Character> =>
      fetchWithAuth<Character>(`/characters/${characterId}/spells/${spellId}`, {method: 'POST'}),

  removeSpell: async (characterId: number, spellId: number): Promise<Character> =>
      fetchWithAuth<Character>(`/characters/${characterId}/spells/${spellId}`, {method: 'DELETE'}),

  // ── Choices ──────────────────────────────────────────────────
  submitChoice: async (
      characterId: number,
      characterFeatureId: number,
      choiceKey: string,
      selectedValues: unknown[]
  ): Promise<void> =>
      fetchWithAuth<void>(
          `/characters/${characterId}/features/${characterFeatureId}/choices/${choiceKey}`,
          {method: 'PUT', body: JSON.stringify({selectedValues})}
      ),

  clearChoice: async (
      characterId: number,
      characterFeatureId: number,
      choiceKey: string
  ): Promise<void> =>
      fetchWithAuth<void>(
          `/characters/${characterId}/features/${characterFeatureId}/choices/${choiceKey}`,
          {method: 'DELETE'}
      ),

  // ── Custom features ──────────────────────────────────────────
  createCustomFeature: async (
      characterId: number,
      data: { name: string; description?: string }
  ): Promise<CustomFeatureResponse> =>
      fetchWithAuth<CustomFeatureResponse>(`/characters/${characterId}/custom-features`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  updateCustomFeature: async (
      characterId: number,
      id: number,
      data: { name: string; description?: string }
  ): Promise<CustomFeatureResponse> =>
      fetchWithAuth<CustomFeatureResponse>(`/characters/${characterId}/custom-features/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

  deleteCustomFeature: async (characterId: number, id: number): Promise<void> =>
      fetchWithAuth<void>(`/characters/${characterId}/custom-features/${id}`, {
        method: 'DELETE',
      }),

  // ── Resources ────────────────────────────────────────────────
  adjustResource: async (
      characterId: number,
      resourceKey: string,
      delta: number
  ): Promise<void> =>
      fetchWithAuth<void>(`/characters/${characterId}/resources/${resourceKey}`, {
        method: 'PATCH',
        body: JSON.stringify({delta}),
      }),

  // ── Share links ──────────────────────────────────────────────
  getShareLink: async (id: number): Promise<ShareLinkResponse> =>
      fetchWithAuth<ShareLinkResponse>(`/characters/${id}/share-link`, {method: 'POST'}),

  regenerateShareLink: async (id: number): Promise<ShareLinkResponse> =>
      fetchWithAuth<ShareLinkResponse>(`/characters/${id}/share-link/regenerate`, {
        method: 'POST',
      }),

  importCharacter: async (url: string): Promise<PublicCharacterResponse> =>
      fetchWithAuth<PublicCharacterResponse>('/characters/import', {
        method: 'POST',
        body: JSON.stringify({url}),
      }),
};

export const publicApi = {
  resolveShare: async (token: string): Promise<PublicCharacterResponse> =>
      fetchPublic<PublicCharacterResponse>(`/public/share/${encodeURIComponent(token)}`),
};


export const equipmentApi = {
  update: async (equipmentId: number, data: EquipmentData): Promise<EquipmentResponse> =>
      fetchWithAuth<EquipmentResponse>(`/equipment/${equipmentId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
};

export type SpellSortField =
    | 'name'
    | 'level'
    | 'castingTime'
    | 'school'
    | 'concentration'
    | 'ritual';

export interface SpellQueryParams {
  page?: number;
  size?: number;
  search?: string;
  sort?: string[];
  minLevel?: number;
  maxLevel?: number;
  school?: SpellSchool;
  concentration?: boolean;
  ritual?: boolean;
}

const buildSpellQuery = (params: SpellQueryParams): string => {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.append('page', params.page.toString());
  if (params.size !== undefined) query.append('size', params.size.toString());
  if (params.search) query.append('search', params.search);
  if (params.minLevel !== undefined) query.append('minLevel', params.minLevel.toString());
  if (params.maxLevel !== undefined) query.append('maxLevel', params.maxLevel.toString());
  if (params.school) query.append('school', params.school);
  if (params.concentration !== undefined) query.append('concentration', String(params.concentration));
  if (params.ritual !== undefined) query.append('ritual', String(params.ritual));
  (params.sort ?? []).forEach(s => query.append('sort', s));
  const qs = query.toString();
  return qs ? `?${qs}` : '';
};

export const spellsApi = {
  list: async (params: SpellQueryParams = {}): Promise<PageResponse<SpellResponse>> =>
      fetchWithAuth<PageResponse<SpellResponse>>(`/spells${buildSpellQuery(params)}`),
};

// ═══════════════════════════════════════════════════════════════
// VAMPIRE: THE MASQUERADE 5E (VTM5) API
// ═══════════════════════════════════════════════════════════════

const characterPath = (chronicleId: number, characterId: number): string =>
    `/vtm/chronicles/${chronicleId}/characters/${characterId}`;

export const vtmApi = {
  // ── Catalog ──────────────────────────────────────────────────
  getClans: async (): Promise<VtmClan[]> =>
      fetchWithAuth<VtmClan[]>('/vtm/catalog/clans'),

  getDisciplines: async (type?: VtmDisciplineType): Promise<VtmDiscipline[]> => {
    const query = type ? `?type=${type}` : '';
    return fetchWithAuth<VtmDiscipline[]>(`/vtm/catalog/disciplines${query}`);
  },

  getPowers: async (disciplineId: number, level?: number): Promise<VtmPower[]> => {
    const params = new URLSearchParams({disciplineId: String(disciplineId)});
    if (level !== undefined) params.append('level', String(level));
    return fetchWithAuth<VtmPower[]>(`/vtm/catalog/powers?${params.toString()}`);
  },

  getPredatorTypes: async (): Promise<VtmPredatorType[]> =>
      fetchWithAuth<VtmPredatorType[]>('/vtm/catalog/predator-types'),

  getMerits: async (category?: TraitCategory): Promise<VtmMerit[]> => {
    const query = category ? `?category=${category}` : '';
    return fetchWithAuth<VtmMerit[]>(`/vtm/catalog/merits${query}`);
  },

  getFlaws: async (category?: TraitCategory): Promise<VtmFlaw[]> => {
    const query = category ? `?category=${category}` : '';
    return fetchWithAuth<VtmFlaw[]>(`/vtm/catalog/flaws${query}`);
  },

  // ── Chronicles ───────────────────────────────────────────────
  listChronicles: async (
      params: PageParams = {}
  ): Promise<PageResponse<VtmChronicleSummary>> =>
      fetchWithAuth<PageResponse<VtmChronicleSummary>>(
          `/vtm/chronicles${buildPageQuery(params)}`),

  getChronicle: async (id: number): Promise<VtmChronicle> =>
      fetchWithAuth<VtmChronicle>(`/vtm/chronicles/${id}`),

  createChronicle: async (data: VtmChronicleRequest): Promise<VtmChronicle> =>
      fetchWithAuth<VtmChronicle>('/vtm/chronicles', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  updateChronicle: async (id: number, data: VtmChronicleRequest): Promise<VtmChronicle> =>
      fetchWithAuth<VtmChronicle>(`/vtm/chronicles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

  updateChronicleStatus: async (
      id: number,
      status: VtmChronicleStatus
  ): Promise<VtmChronicle> =>
      fetchWithAuth<VtmChronicle>(`/vtm/chronicles/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({status}),
      }),

  deleteChronicle: async (id: number): Promise<void> =>
      fetchWithAuth<void>(`/vtm/chronicles/${id}`, {method: 'DELETE'}),

  // ── Characters ───────────────────────────────────────────────
  listCharacters: async (
      chronicleId: number,
      params: PageParams = {}
  ): Promise<PageResponse<VtmCharacter>> =>
      fetchWithAuth<PageResponse<VtmCharacter>>(
          `/vtm/chronicles/${chronicleId}/characters${buildPageQuery(params)}`),

  getCharacter: async (chronicleId: number, characterId: number): Promise<VtmCharacter> =>
      fetchWithAuth<VtmCharacter>(characterPath(chronicleId, characterId)),

  createCharacter: async (
      chronicleId: number,
      data: VtmCharacterRequest
  ): Promise<VtmCharacter> =>
      fetchWithAuth<VtmCharacter>(`/vtm/chronicles/${chronicleId}/characters`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  updateCharacter: async (
      chronicleId: number,
      characterId: number,
      data: VtmCharacterRequest
  ): Promise<VtmCharacter> =>
      fetchWithAuth<VtmCharacter>(characterPath(chronicleId, characterId), {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

  deleteCharacter: async (chronicleId: number, characterId: number): Promise<void> =>
      fetchWithAuth<void>(characterPath(chronicleId, characterId), {method: 'DELETE'}),

  // ── Disciplines ──────────────────────────────────────────────
  assignDiscipline: async (
      chronicleId: number,
      characterId: number,
      data: VtmDisciplineAssignmentRequest
  ): Promise<VtmCharacter> =>
      fetchWithAuth<VtmCharacter>(`${characterPath(chronicleId, characterId)}/disciplines`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  updateDisciplineDots: async (
      chronicleId: number,
      characterId: number,
      disciplineId: number,
      data: VtmDotsUpdateRequest
  ): Promise<VtmCharacter> =>
      fetchWithAuth<VtmCharacter>(
          `${characterPath(chronicleId, characterId)}/disciplines/${disciplineId}/dots`,
          {method: 'PUT', body: JSON.stringify(data)}),

  removeDiscipline: async (
      chronicleId: number,
      characterId: number,
      disciplineId: number
  ): Promise<void> =>
      fetchWithAuth<void>(
          `${characterPath(chronicleId, characterId)}/disciplines/${disciplineId}`,
          {method: 'DELETE'}),

  // ── Mortal mask ──────────────────────────────────────────────
  getMask: async (chronicleId: number, characterId: number): Promise<VtmMortalMask | null> =>
      fetchWithAuth<VtmMortalMask | null>(`${characterPath(chronicleId, characterId)}/mask`),

  saveMask: async (
      chronicleId: number,
      characterId: number,
      data: VtmMortalMaskRequest
  ): Promise<VtmMortalMask> =>
      fetchWithAuth<VtmMortalMask>(`${characterPath(chronicleId, characterId)}/mask`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

  deleteMask: async (chronicleId: number, characterId: number): Promise<void> =>
      fetchWithAuth<void>(`${characterPath(chronicleId, characterId)}/mask`, {
        method: 'DELETE',
      }),

  // ── Share links ──────────────────────────────────────────────
  getShareLink: async (characterId: number): Promise<ShareLinkResponse> =>
      fetchWithAuth<ShareLinkResponse>(`/vtm/characters/${characterId}/share-link`, {
        method: 'POST',
      }),

  regenerateShareLink: async (characterId: number): Promise<ShareLinkResponse> =>
      fetchWithAuth<ShareLinkResponse>(
          `/vtm/characters/${characterId}/share-link/regenerate`,
          {method: 'POST'},
      ),
};

const adminTablePath = (table: string): string =>
    `/vtm/admin/tables/${encodeURIComponent(table)}`;

export const vtmAdminApi = {
  listTables: async (): Promise<VtmTableSummary[]> =>
      fetchWithAuth<VtmTableSummary[]>('/vtm/admin/tables'),

  getTable: async (
      table: string,
      page = 0,
      size = 50
  ): Promise<VtmTableData> =>
      fetchWithAuth<VtmTableData>(
          `${adminTablePath(table)}?page=${page}&size=${size}`),

  createTable: async (data: VtmCreateTableRequest): Promise<VtmTableSummary> =>
      fetchWithAuth<VtmTableSummary>('/vtm/admin/tables', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  dropTable: async (table: string): Promise<VtmBackupInfo> =>
      fetchWithAuth<VtmBackupInfo>(adminTablePath(table), {method: 'DELETE'}),

  addColumn: async (
      table: string,
      data: VtmAddColumnRequest
  ): Promise<void> =>
      fetchWithAuth<void>(`${adminTablePath(table)}/columns`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  editColumn: async (
      table: string,
      column: string,
      data: VtmEditColumnRequest
  ): Promise<void> =>
      fetchWithAuth<void>(
          `${adminTablePath(table)}/columns/${encodeURIComponent(column)}`,
          {method: 'PUT', body: JSON.stringify(data)}),

  dropColumn: async (table: string, column: string): Promise<void> =>
      fetchWithAuth<void>(
          `${adminTablePath(table)}/columns/${encodeURIComponent(column)}`,
          {method: 'DELETE'}),

  insertRow: async (
      table: string,
      data: VtmRowMutationRequest
  ): Promise<void> =>
      fetchWithAuth<void>(`${adminTablePath(table)}/rows`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  updateRow: async (
      table: string,
      data: VtmRowMutationRequest
  ): Promise<void> =>
      fetchWithAuth<void>(`${adminTablePath(table)}/rows`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

  deleteRow: async (
      table: string,
      data: VtmRowMutationRequest
  ): Promise<void> =>
      fetchWithAuth<void>(`${adminTablePath(table)}/rows`, {
        method: 'DELETE',
        body: JSON.stringify(data),
      }),

  backupTable: async (table: string): Promise<VtmBackupInfo> =>
      fetchWithAuth<VtmBackupInfo>(`${adminTablePath(table)}/backup`, {
        method: 'POST',
      }),

  exportTable: async (table: string): Promise<Blob> =>
      fetchWithAuthBlob(`${adminTablePath(table)}/export`),

  listBackups: async (): Promise<VtmBackupInfo[]> =>
      fetchWithAuth<VtmBackupInfo[]>('/vtm/admin/backups'),

  backupDatabase: async (): Promise<VtmBackupInfo> =>
      fetchWithAuth<VtmBackupInfo>('/vtm/admin/backups/database', {method: 'POST'}),

  restoreBackup: async (id: number): Promise<void> =>
      fetchWithAuth<void>(`/vtm/admin/backups/${id}/restore`, {method: 'POST'}),

  deleteBackup: async (id: number): Promise<void> =>
      fetchWithAuth<void>(`/vtm/admin/backups/${id}`, {method: 'DELETE'}),

  downloadBackup: async (id: number): Promise<Blob> =>
      fetchWithAuthBlob(`/vtm/admin/backups/${id}/download`),

  listQueries: async (lab?: string): Promise<VtmQueryInfo[]> =>
      fetchWithAuth<VtmQueryInfo[]>(
          `/vtm/admin/queries${lab ? `?lab=${encodeURIComponent(lab)}` : ''}`),

  getQuery: async (id: number): Promise<VtmQueryInfo> =>
      fetchWithAuth<VtmQueryInfo>(`/vtm/admin/queries/${id}`),

  createQuery: async (data: VtmQueryRequest): Promise<VtmQueryInfo> =>
      fetchWithAuth<VtmQueryInfo>('/vtm/admin/queries', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

  updateQuery: async (
      id: number,
      data: VtmQueryRequest
  ): Promise<VtmQueryInfo> =>
      fetchWithAuth<VtmQueryInfo>(`/vtm/admin/queries/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

  deleteQuery: async (id: number): Promise<void> =>
      fetchWithAuth<void>(`/vtm/admin/queries/${id}`, {method: 'DELETE'}),

  runQuery: async (id: number): Promise<VtmQueryResult> =>
      fetchWithAuth<VtmQueryResult>(`/vtm/admin/queries/${id}/run`, {
        method: 'POST',
      }),

  exportQuery: async (id: number): Promise<Blob> =>
      fetchWithAuthBlob(`/vtm/admin/queries/${id}/export`),
};
