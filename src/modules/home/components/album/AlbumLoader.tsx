'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from 'react';
import { Album } from './Album';
import type { AlbumDetail } from '../../types';
import styles from './Album.module.css';
import type { AlbumResource } from './album-resource';

type Props = Omit<ComponentProps<typeof Album>, 'album' | 'onPrepared' | 'onPreparationError'> & {
  preview: boolean;
  resource: AlbumResource;
};

export function AlbumLoader({ preview, resource, ...props }: Props) {
  const id = props.selection.id;
  const [state, setState] = useState<{ id: string; album?: AlbumDetail; error?: string }>({ id });
  const [attempt, setAttempt] = useState(0);
  const [prepared, setPrepared] = useState(false);
  const onPrepared = useCallback(() => setPrepared(true), []);
  const onPreparationError = useCallback(() => {
    setPrepared(false);
    setState({ id, error: 'Foto album belum dapat dimuat. Silakan coba lagi.' });
  }, [id]);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load(fresh = false) {
      try {
        if (preview && document.hidden) return;
        const album = await resource.get(id, fresh || attempt > 0);
        if (!controller.signal.aborted)
          setState((current) =>
            current.id === id && !current.error && current.album?.revision === album.revision
              ? current
              : { id, album },
          );
      } catch (error) {
        if (!controller.signal.aborted) {
          setPrepared(false);
          setState({
            id,
            error: error instanceof Error ? error.message : 'Album belum dapat dimuat.',
          });
        }
      } finally {
        if (preview && !controller.signal.aborted) timer = setTimeout(() => void load(true), 3000);
      }
    }
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [id, preview, attempt, resource]);

  return (
    <>
      {state.id === id && state.album && (
        <Album
          {...props}
          album={state.album}
          onPrepared={onPrepared}
          onPreparationError={onPreparationError}
        />
      )}
      {!prepared && (
        <AlbumLoadState
          error={state.id === id ? state.error : undefined}
          retry={() => setAttempt((value) => value + 1)}
          close={() => props.onClose()}
        />
      )}
    </>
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
      aria-label="Menyiapkan album"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      {!error && (
        <p className="sr-only" role="status">
          Menyiapkan album…
        </p>
      )}
      {error && (
        <div className={styles.loadPanel}>
          <p role="alert">{error}</p>
          <button onClick={retry}>Coba lagi</button>
          <button onClick={close}>Kembali</button>
        </div>
      )}
    </dialog>
  );
}
