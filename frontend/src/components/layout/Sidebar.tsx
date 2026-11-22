import {useCharacter} from '@/context/CharacterContext';
import {useVtm} from '@/context/VtmContext';
import {Button} from '@/components/common/Button';
import {ConfirmModal} from '@/components/common/Modal';
import {CreateCharacterModal} from '@/components/character/CreateCharacterModal';
import {CreateVtmCharacterModal} from '@/components/vtm/CreateVtmCharacterModal';
import {useState} from 'react';
import {getRaceDisplayName, is2024Race} from '@/utils/races';
import type {VtmCharacter} from '@/types';
import styles from './Sidebar.module.css';

type DeleteKind = 'dnd' | 'vtm' | null;

interface DeleteModalState {
  open: boolean;
  kind: DeleteKind;
  id: number | null;
}

interface SidebarProps {
  isExpanded: boolean;
  setIsExpanded: (isExpanded: boolean) => void;
  isDesktop: boolean;
}

const initialFor = (name: string) => name.trim().charAt(0).toUpperCase() || '?';

export function Sidebar({isExpanded, setIsExpanded, isDesktop}: SidebarProps) {
  const {
    characters,
    currentCharacter,
    loading,
    races,
    selectCharacter,
    deleteCharacter,
  } = useCharacter();
  const vtm = useVtm();

  const [deleteModal, setDeleteModal] = useState<DeleteModalState>(
      {open: false, kind: null, id: null});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isCreateVtmOpen, setIsCreateVtmOpen] = useState<boolean>(false);

  const is2024Character = (character: typeof characters[number]): boolean => {
    if (character.characterType) {
      return character.characterType === 'DND24';
    }
    return is2024Race(races, character.raceKey);
  };

  const dnd14 = characters.filter(character => !is2024Character(character));
  const dnd24 = characters.filter(character => is2024Character(character));

  const vtmChroniclesWithCharacters = vtm.chronicles.filter(chronicle =>
      vtm.characters.some(character => character.chronicleId === chronicle.id));

  const knownChronicleIds = new Set(vtm.chronicles.map(chronicle => chronicle.id));
  const orphanVtmCharacters = vtm.characters.filter(
      character => !knownChronicleIds.has(character.chronicleId));

  const handleDeleteConfirm = async (): Promise<void> => {
    if (deleteModal.id !== null) {
      if (deleteModal.kind === 'dnd') {
        await deleteCharacter(deleteModal.id);
      } else if (deleteModal.kind === 'vtm') {
        const target = vtm.characters.find(c => c.id === deleteModal.id);
        if (target) await vtm.deleteCharacter(target);
      }
    }
    setDeleteModal({open: false, kind: null, id: null});
  };

  const handleMouseEnter = () => {
    if (isDesktop) setIsExpanded(true);
  };

  const handleMouseLeave = () => {
    if (isDesktop) setIsExpanded(false);
  };

  const handleSelectDnd = (id: number) => {
    vtm.clearCurrent();
    selectCharacter(id);
    if (!isDesktop) setIsExpanded(false);
  };

  const handleSelectVtm = (id: number) => {
    vtm.selectCharacter(id);
    if (!isDesktop) setIsExpanded(false);
  };

  const renderDndItem = (character: typeof characters[number]) => {
    const isActive = !vtm.currentCharacter && currentCharacter?.id === character.id;
    const raceDisplay = getRaceDisplayName(races, character.raceKey);
    const metaParts = [raceDisplay, character.classDisplay].filter(Boolean);

    return (
        <div
            key={`dnd-${character.id}`}
            className={`${styles.characterItem} ${isActive ? styles.active : ''}`}
        >
          <button
              className={styles.characterButton}
              onClick={() => handleSelectDnd(character.id)}
          >
            <div className={styles.characterAvatar}>{initialFor(character.name)}</div>
            <div className={styles.characterInfo}>
              <span className={styles.characterName}>{character.name}</span>
              <span className={styles.characterMeta}>
                {metaParts.join(' • ') || 'Level ' + character.totalLevel}
              </span>
            </div>
          </button>
          <button
              className={styles.deleteButton}
              onClick={() => setDeleteModal({open: true, kind: 'dnd', id: character.id})}
              aria-label={`Delete ${character.name}`}
          >
            🗑️
          </button>
        </div>
    );
  };

  const renderVtmItem = (character: VtmCharacter) => {
    const isActive = vtm.currentCharacter?.id === character.id;
    const metaParts = [character.clanName, character.predatorTypeName].filter(Boolean);

    return (
        <div
            key={`vtm-${character.id}`}
            className={`${styles.characterItem} ${styles.vtmItem} ${isActive ? styles.active : ''}`}
        >
          <button
              className={styles.characterButton}
              onClick={() => handleSelectVtm(character.id)}
          >
            <div className={`${styles.characterAvatar} ${styles.vtmAvatar}`}>
              {initialFor(character.name)}
            </div>
            <div className={styles.characterInfo}>
              <span className={styles.characterName}>{character.name}</span>
              <span className={styles.characterMeta}>
                {metaParts.join(' • ') || 'Vampire'}
              </span>
            </div>
          </button>
          <button
              className={styles.deleteButton}
              onClick={() => setDeleteModal({open: true, kind: 'vtm', id: character.id})}
              aria-label={`Delete ${character.name}`}
          >
            🗑️
          </button>
        </div>
    );
  };

  const railDnd = characters;
  const railVtm = vtm.characters;

  const isDndActive = !vtm.currentCharacter;
  const isVtmActive = (id: number) => vtm.currentCharacter?.id === id;

  const deleteTitle = deleteModal.kind === 'vtm' ? 'Delete Vampire' : 'Delete Character';
  const deleteMessage = deleteModal.kind === 'vtm'
      ? 'Are you sure you want to delete this vampire? This action cannot be undone.'
      : 'Are you sure you want to delete this character? This action cannot be undone.';

  const openDndCreate = () => {
    vtm.clearCurrent();
    setIsCreateModalOpen(true);
  };
  const openVtmCreate = () => {
    setIsCreateVtmOpen(true);
  };

  return (
      <>
        <aside
            className={`${styles.sidebar} ${isExpanded ? styles.expanded : ''}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
          <div className={styles.rail} aria-hidden={isExpanded}>
            <button
                type="button"
                className={styles.railCreateButton}
                onClick={openDndCreate}
                title="Create new D&D character"
                aria-label="Create new D&D character"
                disabled={loading}
            >
              +
            </button>
            <button
                type="button"
                className={`${styles.railCreateButton} ${styles.railCreateVtm}`}
                onClick={openVtmCreate}
                title="Create new vampire"
                aria-label="Create new vampire"
                disabled={vtm.loading}
            >
              V
            </button>
            <div className={styles.railList}>
              {railDnd.map(character => {
                const isActive = isDndActive && currentCharacter?.id === character.id;
                const raceDisplay = getRaceDisplayName(races, character.raceKey);
                const tooltip = [character.name, raceDisplay, character.classDisplay]
                    .filter(Boolean).join(' — ');
                return (
                    <button
                        key={`rail-dnd-${character.id}`}
                        type="button"
                        className={`${styles.railAvatar} ${isActive ? styles.railAvatarActive : ''}`}
                        onClick={() => handleSelectDnd(character.id)}
                        title={tooltip}
                        aria-label={tooltip}
                    >
                      {initialFor(character.name)}
                    </button>
                );
              })}
              {railVtm.length > 0 && <div className={styles.railDivider}/>}
              {railVtm.map(character => {
                const tooltip = [character.name, character.clanName, character.predatorTypeName]
                    .filter(Boolean).join(' — ');
                return (
                    <button
                        key={`rail-vtm-${character.id}`}
                        type="button"
                        className={`${styles.railAvatar} ${styles.vtmAvatar} ${isVtmActive(character.id) ? styles.railAvatarActive : ''}`}
                        onClick={() => handleSelectVtm(character.id)}
                        title={tooltip}
                        aria-label={tooltip}
                    >
                      {initialFor(character.name)}
                    </button>
                );
              })}
            </div>
          </div>

          <div className={styles.content}>
            <div className={styles.header}>
              <h2 className={styles.title}>Characters</h2>
            </div>
            <div className={styles.actions}>
              <Button
                  variant="primary"
                  size="small"
                  fullWidth
                  onClick={openDndCreate}
                  disabled={loading}
              >
                + D&D Character
              </Button>
              <Button
                  variant="secondary"
                  size="small"
                  fullWidth
                  onClick={openVtmCreate}
                  disabled={vtm.loading}
              >
                + Vampire
              </Button>
            </div>

            <nav className={styles.characterList}>
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>D&D 2014</span>
                  <span className={styles.sectionCount}>{dnd14.length}</span>
                </div>
                {dnd14.length === 0 ? (
                    <p className={styles.sectionEmpty}>No characters.</p>
                ) : (
                    dnd14.map(renderDndItem)
                )}
              </div>

              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>D&D 2024</span>
                  <span className={styles.sectionCount}>{dnd24.length}</span>
                </div>
                {dnd24.length === 0 ? (
                    <p className={styles.sectionEmpty}>No characters.</p>
                ) : (
                    dnd24.map(renderDndItem)
                )}
              </div>

              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>VTM5 — Vampire</span>
                  <span className={`${styles.sectionCount} ${styles.vtmCount}`}>
                    {vtm.characters.length}
                  </span>
                </div>
                {vtm.loading ? (
                    <p className={styles.sectionEmpty}>Loading...</p>
                ) : vtm.characters.length === 0 ? (
                    <p className={styles.sectionEmpty}>No vampires yet.</p>
                ) : (
                    <>
                      {vtmChroniclesWithCharacters.map(chronicle => (
                          <div key={`chronicle-${chronicle.id}`} className={styles.chronicleGroup}>
                            <div className={styles.chronicleLabel}>{chronicle.title}</div>
                            {vtm.characters
                                .filter(character => character.chronicleId === chronicle.id)
                                .map(renderVtmItem)}
                          </div>
                      ))}
                      {orphanVtmCharacters.length > 0 && (
                          <div className={styles.chronicleGroup}>
                            <div className={styles.chronicleLabel}>Unfiled</div>
                            {orphanVtmCharacters.map(renderVtmItem)}
                          </div>
                      )}
                    </>
                )}
              </div>

              {loading && <p className={styles.emptyMessage}>Loading...</p>}
            </nav>
          </div>
        </aside>

        {!isDesktop && isExpanded && (
            <div className={styles.overlay} onClick={() => setIsExpanded(false)}/>
        )}

        <ConfirmModal
            isOpen={deleteModal.open}
            onClose={() => setDeleteModal({open: false, kind: null, id: null})}
            onConfirm={handleDeleteConfirm}
            title={deleteTitle}
            message={deleteMessage}
            confirmText="Delete"
            variant="danger"
        />
        <CreateCharacterModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
        />
        <CreateVtmCharacterModal
            isOpen={isCreateVtmOpen}
            onClose={() => setIsCreateVtmOpen(false)}
        />
      </>
  );
}