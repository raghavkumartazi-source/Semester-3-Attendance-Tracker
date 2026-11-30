'use client';

import { createContext, Fragment, useContext, useEffect, useState, type ReactNode } from 'react';
import { CURRENT_SEMESTER, SEMESTERS, type SemesterNumber, type SemesterProfile } from '@/lib/config';

const preferenceKey = 'tracker-selected-semester';
const SemesterContext = createContext<{
  semester: SemesterNumber;
  profile: SemesterProfile;
  setSemester: (number: SemesterNumber) => void;
} | null>(null);

export function SemesterProvider({ children }: { children: ReactNode }) {
  const [semester, select] = useState<SemesterNumber>(CURRENT_SEMESTER);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved === '3' || saved === '4') select(Number(saved) as SemesterNumber);
    } catch { /* The selector also works for this visit without storage. */ }
  }, []);

  function setSemester(number: SemesterNumber) {
    select(number);
    try { localStorage.setItem(preferenceKey, String(number)); } catch { /* Session only. */ }
  }

  return <SemesterContext.Provider value={{ semester, profile: SEMESTERS[semester], setSemester }}>{children}</SemesterContext.Provider>;
}

export function useSemester() {
  const value = useContext(SemesterContext);
  if (!value) throw new Error('Missing SemesterProvider');
  return value;
}

/** Close open forms and reset course pickers when the user changes terms. */
export function SemesterPage({ children }: { children: ReactNode }) {
  const { semester } = useSemester();
  return <Fragment key={semester}>{children}</Fragment>;
}
