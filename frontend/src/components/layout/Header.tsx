import {useLocation} from 'react-router-dom';
import {useAuth} from '@/context/AuthContext';
import {useCharacterHub} from '@/context/CharacterHubContext';
import {ThemeToggle} from '@/components/common/ThemeToggle';
import {Button} from '@/components/common/Button';
import DndIcon from '@assets/icons/dndIcon.svg?react';
import styles from './Header.module.css';

interface HeaderProps {
  isSidebarExpanded: boolean;
  onToggleSidebar: () => void;
}

export function Header({isSidebarExpanded, onToggleSidebar}: HeaderProps) {
  const {user, logout} = useAuth();
  const {active} = useCharacterHub();
  const location = useLocation();

  const isVtmAdmin = location.pathname.startsWith('/vtm/admin');
  const title = isVtmAdmin
      ? 'VTM DB Admin'
      : active?.system === 'VTM5'
          ? 'Vampire Sheet'
          : active
              ? 'D&D Sheet'
              : 'Character Sheet';

  return (
      <header className={styles.header}>
        <button
            className={styles.hamburger}
            onClick={onToggleSidebar}
            aria-label={isSidebarExpanded ? 'Close menu' : 'Open menu'}
            aria-expanded={isSidebarExpanded}
        >
          <span className={styles.hamburgerLine}></span>
          <span className={styles.hamburgerLine}></span>
          <span className={styles.hamburgerLine}></span>
        </button>

        <div className={styles.left}>
          <h1 className={styles.logo}>
          <span className={styles.logoIcon}>
            <DndIcon/>
          </span>
            <span className={styles.logoText}>{title}</span>
          </h1>
        </div>

        <div className={styles.right}>
          <ThemeToggle/>
          {user && (
              <>
                <span className={styles.username}>{user.username}</span>
                <Button variant="ghost" size="small" onClick={logout}>
                  Logout
                </Button>
              </>
          )}
        </div>
      </header>
  );
}
