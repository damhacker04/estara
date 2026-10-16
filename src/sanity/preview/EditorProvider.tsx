'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { editAttribute } from './attributes';
export { editAttribute, itemPath } from './attributes';
import styles from './Editor.module.css';

const EditorContext = createContext<{
  enabled: boolean;
  quiet: boolean;
  setQuiet: (value: boolean) => void;
}>({ enabled: false, quiet: false, setQuiet: () => {} });

export function EditorProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const [quiet, setQuiet] = useState(true);
  return (
    <EditorContext.Provider value={{ enabled, quiet: enabled && quiet, setQuiet }}>
      {enabled ? <div className={quiet ? styles.quiet : undefined}>{children}</div> : children}
    </EditorContext.Provider>
  );
}

export const useEditor = () => useContext(EditorContext);

export function useEdit(type: string, id: string, isSanity = true) {
  const { quiet } = useEditor();
  return (path: string) => ({
    'data-sanity': quiet && isSanity ? editAttribute(type, id, path) : undefined,
  });
}
