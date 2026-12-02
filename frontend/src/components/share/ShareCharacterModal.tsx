import {useEffect, useState} from 'react';
import {Modal} from '@/components/common/Modal';
import {Button} from '@/components/common/Button';
import {charactersApi, vtmApi} from '@/services/api';
import type {CharacterType} from '@/types';
import styles from './ShareCharacterModal.module.css';

const normalizeShareUrl = (raw: string): string => {
  try {
    const parsed = new URL(raw, window.location.origin);
    return `${window.location.origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return raw;
  }
};

interface ShareCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  system: CharacterType;
  characterId: number;
  characterName: string;
}

export function ShareCharacterModal({
  isOpen,
  onClose,
  system,
  characterId,
  characterName,
}: ShareCharacterModalProps) {
  const isVtm = system === 'VTM5';

  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setUrl('');
    setError(null);
    setBusy(false);
    setCopied(false);
  }, [isOpen, characterId, system]);

  const generate = async (regenerate: boolean): Promise<void> => {
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      const response = isVtm
          ? regenerate
              ? await vtmApi.regenerateShareLink(characterId)
              : await vtmApi.getShareLink(characterId)
          : regenerate
              ? await charactersApi.regenerateShareLink(characterId)
              : await charactersApi.getShareLink(characterId);
      setUrl(normalizeShareUrl(response.url));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate a share link.');
    } finally {
      setBusy(false);
    }
  };

  const copy = async (): Promise<void> => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setError(null);
    } catch {
      setError('Could not copy automatically. Select the link and copy it manually.');
    }
  };

  const footer = (
      <Button variant="secondary" onClick={onClose}>Close</Button>
  );

  return (
      <Modal
          isOpen={isOpen}
          onClose={onClose}
          title={`Share ${characterName}`}
          size="medium"
          footer={footer}
      >
        <div className={styles.body}>
          <p className={styles.hint}>
            Anyone with the link can view this character without logging in. Generating a new
            link revokes the previous one.
          </p>

          {!url ? (
              <div className={styles.actions}>
                <Button onClick={() => void generate(false)} disabled={busy}>
                  {busy ? 'Generating...' : 'Generate share link'}
                </Button>
              </div>
          ) : (
              <>
                <label className={styles.label} htmlFor="share-character-url">
                  Share URL
                </label>
                <div className={styles.urlRow}>
                  <input
                      id="share-character-url"
                      className={styles.urlInput}
                      value={url}
                      readOnly
                      onFocus={event => event.currentTarget.select()}
                  />
                  <Button variant="secondary" onClick={() => void copy()}>
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
                <div className={styles.actions}>
                  <Button
                      variant="secondary"
                      onClick={() => void generate(true)}
                      disabled={busy}
                  >
                    {busy ? 'Regenerating...' : 'Regenerate link'}
                  </Button>
                </div>
              </>
          )}

          {error && <p className={styles.error}>{error}</p>}
        </div>
      </Modal>
  );
}
