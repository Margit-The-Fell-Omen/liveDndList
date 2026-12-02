import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '@/context/AuthContext';
import {useCharacterHub} from '@/context/CharacterHubContext';
import {Button} from '@/components/common/Button';
import {ConfirmModal} from '@/components/common/Modal';
import {CreateCharacterLauncher} from '@/components/character/CreateCharacterLauncher';
import type {CharacterRef} from '@/types';
import styles from './Sidebar.module.css';

interface DeleteModalState {
  open: boolean;
  character: CharacterRef | null;
}

interface SidebarProps {
  isExpanded: boolean;
  setIsExpanded: (isExpanded: boolean) => void;
  isDesktop: boolean;
}

const initialFor = (name: string) => name.trim().charAt(0).toUpperCase() || '?';

export function Sidebar({isExpanded, setIsExpanded, isDesktop}: SidebarProps) {
  const {user} = useAuth();
  const {characters, active, loading, select, deleteCharacter} = useCharacterHub();
  const isAdmin = user?.roles?.includes('ROLE_ADMIN') ?? false;

  const [deleteModal, setDeleteModal] = useState<DeleteModalState>(
      {open: false, character: null});
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);

  const dnd14 = useMemo(
      () => characters.filter(character => character.system === 'DND14'),
      [characters],
  );
  const dnd24 = useMemo(
      () => characters.filter(character => character.system === 'DND24'),
      [characters],
  );
  const vtmCharacters = useMemo(
      () => characters.filter(character => character.system === 'VTM5'),
      [characters],
  );

  const vtmGroups = useMemo(() => {
    const groups = new Map<string, {
      key: string;
      title: string;
      characters: CharacterRef[];
    }>();

    for (const character of vtmCharacters) {
      const groupKey = character.chronicleId != null
          ? `chronicle-${character.chronicleId}`
          : 'unfiled';
      let group = groups.get(groupKey);
      if (!group) {
        group = {
          key: groupKey,
          title: character.chronicleTitle
              ?? (character.chronicleId != null
                  ? `Chronicle #${character.chronicleId}`
                  : 'Unfiled'),
          characters: [],
        };
        groups.set(groupKey, group);
      }
      group.characters.push(character);
    }

    return Array.from(groups.values());
  }, [vtmCharacters]);

  const handleDeleteConfirm = async (): Promise<void> => {
    const target = deleteModal.character;
    if (target) {
      await deleteCharacter(target);
    }
    setDeleteModal({open: false, character: null});
  };

  const handleMouseEnter = () => {
    if (isDesktop) setIsExpanded(true);
  };

  const handleMouseLeave = () => {
    if (isDesktop) setIsExpanded(false);
  };

  const handleSelect = (character: CharacterRef) => {
    select(character);
    if (!isDesktop) setIsExpanded(false);
  };

  const renderCharacterItem = (character: CharacterRef) => {
    const isActive = active?.key === character.key;
    const isVtm = character.system === 'VTM5';
    const systemLabel = isVtm ? 'V5' : character.system === 'DND24' ? '2024' : '2014';
    const systemBadgeClass = isVtm ? styles.systemBadgeVtm : styles.systemBadgeDnd;

    return (
        <div
            key={character.key}
            className={`${styles.characterItem} ${isVtm ? styles.vtmItem : ''}
              ${isActive ? styles.active : ''}`}
        >
          <button
              className={styles.characterButton}
              onClick={() => handleSelect(character)}
          >
            <div className={`${styles.characterAvatar} ${isVtm ? styles.vtmAvatar : ''}`}>
              {initialFor(character.name)}
            </div>
            <div className={styles.characterInfo}>
              <span className={styles.characterName}>{character.name}</span>
              <span className={styles.characterMeta}>
                <span className={`${styles.systemBadge} ${systemBadgeClass}`}>
                  {systemLabel}
                </span>
                <span className={styles.characterMetaText}>{character.meta}</span>
              </span>
            </div>
          </button>
          <button
              className={styles.deleteButton}
              onClick={() => setDeleteModal({open: true, character})}
              aria-label={`Delete ${character.name}`}
          >
            🗑️
          </button>
        </div>
    );
  };

  const renderRailCharacter = (character: CharacterRef) => {
    const isActive = active?.key === character.key;
    const isVtm = character.system === 'VTM5';
    const systemLabel = isVtm
        ? 'VTM5'
        : character.system === 'DND24'
            ? 'D&D 2024'
            : 'D&D 2014';
    const tooltip = [character.name, systemLabel, character.meta]
        .filter(Boolean)
        .join(' — ');

    return (
        <button
            key={`rail-${character.key}`}
            type="button"
            className={`${styles.railAvatar} ${isVtm ? styles.vtmAvatar : ''}
              ${isActive ? styles.railAvatarActive : ''}`}
            onClick={() => handleSelect(character)}
            title={tooltip}
            aria-label={tooltip}
        >
          {initialFor(character.name)}
        </button>
    );
  };

  const openCreate = () => setIsCreateOpen(true);

  const deleteTitle = deleteModal.character?.system === 'VTM5'
      ? 'Delete Vampire'
      : 'Delete Character';
  const deleteMessage = deleteModal.character?.system === 'VTM5'
      ? 'Are you sure you want to delete this vampire? This action cannot be undone.'
      : 'Are you sure you want to delete this character? This action cannot be undone.';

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
                onClick={openCreate}
                title="Create character"
                aria-label="Create character"
                disabled={loading}
            >
              +
            </button>
            <div className={styles.railList}>
              {characters.map(renderRailCharacter)}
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
                  onClick={openCreate}
                  disabled={loading}
              >
                + Create Character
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
                    dnd14.map(renderCharacterItem)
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
                    dnd24.map(renderCharacterItem)
                )}
              </div>

              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>VTM5 — Vampire</span>
                  <span className={`${styles.sectionCount} ${styles.vtmCount}`}>
                    {vtmCharacters.length}
                  </span>
                </div>
                {vtmCharacters.length === 0 && loading ? (
                    <p className={styles.sectionEmpty}>Loading...</p>
                ) : vtmCharacters.length === 0 ? (
                    <p className={styles.sectionEmpty}>No vampires yet.</p>
                ) : (
                    vtmGroups.map(group => (
                        <div key={group.key} className={styles.chronicleGroup}>
                          <div className={styles.chronicleLabel}>{group.title}</div>
                          {group.characters.map(renderCharacterItem)}
                        </div>
                    ))
                )}
              </div>

              {loading && <p className={styles.emptyMessage}>Loading...</p>}
            </nav>

            {isAdmin && (
                <div className={styles.adminLinkRow}>
                  <Link to="/vtm/admin" className={styles.adminLink}>
                    VTM DB Admin
                  </Link>
                </div>
            )}
          </div>
        </aside>

        {!isDesktop && isExpanded && (
            <div className={styles.overlay} onClick={() => setIsExpanded(false)}/>
        )}

        <ConfirmModal
            isOpen={deleteModal.open}
            onClose={() => setDeleteModal({open: false, character: null})}
            onConfirm={handleDeleteConfirm}
            title={deleteTitle}
            message={deleteMessage}
            confirmText="Delete"
            variant="danger"
        />
        <CreateCharacterLauncher
            isOpen={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
        />
      </>
  );
}
