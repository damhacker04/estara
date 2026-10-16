'use client';

import { VisualEditing } from 'next-sanity/visual-editing/client-component';
import styles from './PreviewTools.module.css';

export function PreviewTools({ error, drafts }: { error?: string; drafts: boolean }) {
  return (
    <>
      <div className={styles.toolbar} role="status">
        <span>{error || `Preview ${drafts ? 'draft' : 'published'} · staging`}</span>
        <form action="/api/draft-mode/disable" method="post">
          <button>Keluar preview</button>
        </form>
      </div>
      <VisualEditing />
    </>
  );
}
