import { createContext, useContext } from 'react';

const YaaraBaseContext = createContext('/yaara-portfolio');

export function YaaraBaseProvider({ base, children }: { base: string; children: React.ReactNode }) {
  return <YaaraBaseContext.Provider value={base}>{children}</YaaraBaseContext.Provider>;
}

export function useYaaraBase(): string {
  return useContext(YaaraBaseContext);
}