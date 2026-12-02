import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {publicApi} from '@/services/api';
import {ThemeToggle} from '@/components/common/ThemeToggle';
import {PublicDndCharacterView} from '@/components/public/PublicDndCharacterView';
import {PublicVtmCharacterView} from '@/components/public/PublicVtmCharacterView';
import type {PublicCharacterResponse} from '@/types';
import DndIcon from '@assets/icons/dndIcon.svg?react';
import styles from './PublicSharePage.module.css';

export function PublicSharePage() {
  const {token} = useParams<{ token: string }>();
  const [payload, setPayload] = useState<PublicCharacterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Missing share token.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    publicApi.resolveShare(token)
        .then(response => {
          if (!cancelled) {
            setPayload(response);
          }
        })
        .catch(err => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : 'Failed to load the shared character.');
          }
        })
        .finally(() => {
          if (!cancelled) {
            setLoading(false);
          }
        });

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const name = payload?.vtmCharacter?.name ?? payload?.dndCharacter?.name;
    if (!name) return;

    const previousTitle = document.title;
    document.title = `${name} — Shared Character`;

    return () => {
      document.title = previousTitle;
    };
  }, [payload]);

  const hasVtm = payload?.characterType === 'VTM5' && !!payload.vtmCharacter;
  const hasDnd = !!payload
      && payload.characterType !== 'VTM5'
      && !!payload.dndCharacter;

  return (
      <div className={styles.page}>
        <header className={styles.topbar}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandIcon}><DndIcon/></span>
            <span>Live D&D List</span>
          </Link>
          <div className={styles.topbarActions}>
            <span className={styles.sharedLabel}>Shared character</span>
            <ThemeToggle/>
          </div>
        </header>

        <main className={styles.container}>
          {loading && (
              <div className={styles.loading}>Loading shared character...</div>
          )}

          {!loading && error && (
              <div className={styles.errorCard}>
                <h1 className={styles.errorTitle}>Character unavailable</h1>
                <p className={styles.errorText}>{error}</p>
                <p className={styles.errorHint}>
                  The link may be invalid or the owner may have revoked it.
                </p>
                <Link to="/" className={styles.homeLink}>Open the app</Link>
              </div>
          )}

          {!loading && !error && payload && hasVtm && (
              <PublicVtmCharacterView character={payload.vtmCharacter!}/>
          )}

          {!loading && !error && payload && hasDnd && (
              <PublicDndCharacterView character={payload.dndCharacter!}/>
          )}

          {!loading && !error && payload && !hasVtm && !hasDnd && (
              <div className={styles.errorCard}>
                <h1 className={styles.errorTitle}>Character unavailable</h1>
                <p className={styles.errorText}>
                  This share link does not contain a readable character.
                </p>
                <Link to="/" className={styles.homeLink}>Open the app</Link>
              </div>
          )}

          {!loading && !error && payload && (hasVtm || hasDnd) && (
              <p className={styles.footerNote}>Read-only shared character view.</p>
          )}
        </main>
      </div>
  );
}
