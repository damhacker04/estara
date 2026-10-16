'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

const HomeExperience = createContext({ started: false, start: () => {} });

export function HomeExperienceProvider({ children }: { children: ReactNode }) {
  const [started, setStarted] = useState(false);
  const start = useCallback(() => setStarted(true), []);
  return <HomeExperience.Provider value={{ started, start }}>{children}</HomeExperience.Provider>;
}

export const useHomeExperience = () => useContext(HomeExperience);
