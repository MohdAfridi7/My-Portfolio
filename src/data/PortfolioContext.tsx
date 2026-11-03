'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { buildSectionMeta, type PortfolioData, type SectionMeta } from './portfolio';

export type PortfolioValue = Omit<PortfolioData, 'skillEvidence'> & {
  /** skill name → where it appears on the resume */
  skillEvidence: Record<string, string[]>;
  sectionMeta: SectionMeta;
};

const Ctx = createContext<PortfolioValue | null>(null);

export function PortfolioProvider({ data, children }: { data: PortfolioData; children: ReactNode }) {
  const value = useMemo<PortfolioValue>(
    () => ({
      ...data,
      skillEvidence: Object.fromEntries(data.skillEvidence.map((e) => [e.skill, e.items])),
      sectionMeta: buildSectionMeta(data),
    }),
    [data],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePortfolio(): PortfolioValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePortfolio must be used inside <PortfolioProvider>');
  return v;
}
