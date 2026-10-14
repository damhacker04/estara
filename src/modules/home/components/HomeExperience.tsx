'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

const HomeExperience = createContext({ started: false, start: () => {} });

export function HomeExperienceProvider({ children }: { children: ReactNode }) {
  const [started, setStarted] = useState(false);
  return (
    <HomeExperience.Provider value={{ started, start: () => setStarted(true) }}>
      {children}
    </HomeExperience.Provider>
  );
}

export const useHomeExperience = () => useContext(HomeExperience);
