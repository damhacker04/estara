'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { Album } from './Album';
import type { AlbumDetail } from '../../types';
import styles from './Album.module.css';

type Props = Omit<ComponentProps<typeof Album>, 'album'> & { preview: boolean };

export function AlbumLoader({ preview, ...props }: Props) {
  const id = props.selection.id;
  const [state, setState] = useState<{ id: string; album?: AlbumDetail; error?: string }>({ id });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      try {
        if (preview && document.hidden) return;
        const response = await fetch(
          `/api/content/albums/${encodeURIComponent(id)}${preview ? '?preview=1' : ''}`,
          {
            cache: 'no-store',
            signal: controller.signal,
          },
        );
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? 'Album ini belum tersedia.'
              : 'Album belum dapat dimuat. Silakan coba lagi.',
          );
        const album: AlbumDetail = await response.json();
        if (!controller.signal.aborted)
          setState((current) =>
            current.id === id && !current.error && current.album?.revision === album.revision
              ? current
              : { id, album },
          );
      } catch (error) {
        if (!controller.signal.aborted)
          setState({
            id,
            error: error instanceof Error ? error.message : 'Album belum dapat dimuat.',
          });
      } finally {
        if (preview && !controller.signal.aborted) timer = setTimeout(load, 3000);
      }
    }
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [id, preview, attempt]);

  if (state.id === id && state.album) return <Album {...props} album={state.album} />;
  return (
    <AlbumLoadState
      error={state.id === id ? state.error : undefined}
      retry={() => setAttempt((value) => value + 1)}
      close={() => props.onClose()}
    />
  );
}

function AlbumLoadState({
  error,
  retry,
  close,
}: {
  error?: string;
  retry: () => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={styles.loadState}
      aria-label="Memuat album"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className={styles.loadPanel}>
        <p role="status">{error || 'Memuat album…'}</p>
        {error && <button onClick={retry}>Coba lagi</button>}
        <button onClick={close}>{error ? 'Kembali' : 'Batal'}</button>
      </div>
    </dialog>
  );
}
