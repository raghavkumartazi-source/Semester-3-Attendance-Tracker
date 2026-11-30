import { SEMESTERS, type SemesterProfile } from './config';
import { generateSemesterSessions } from './sessions';
import { Session } from './types';

const STORAGE_KEY = 'attendance-tracker-v1';

export interface StorageData {
  sessions: Session[];
  version: number;
}

function allScheduledSessions() {
  return Object.values(SEMESTERS).flatMap(profile => generateSemesterSessions(profile));
}

/** Keep manual classes and saved timetable slots even if the official timetable changes. */
function restoreSessions(schedule: Session[], saved: Session[]) {
  const byId = new Map(schedule.map(session => [session.id, session]));
  for (const session of saved) {
    const scheduled = byId.get(session.id);
    byId.set(session.id, scheduled
      ? { ...scheduled, status: session.status, updatedAt: session.updatedAt }
      : session);
  }
  return Array.from(byId.values());
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false;
  const session = value as Partial<Session>;
  return typeof session.id === 'string' && typeof session.subjectCode === 'string'
    && typeof session.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(session.date)
    && typeof session.startTime === 'string' && typeof session.endTime === 'string'
    && typeof session.day === 'number' && typeof session.isExtra === 'boolean'
    && ['Lecture', 'Tutorial', 'Lab'].some(type => type === session.classType)
    && ['UNMARKED', 'PRESENT', 'ABSENT', 'CANCELLED'].some(status => status === session.status);
}

export const storage = {
  load(): Session[] {
    if (typeof window === 'undefined') return [];
    const schedule = allScheduledSessions();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return schedule;

    try {
      const data: StorageData = JSON.parse(raw);
      if (!Array.isArray(data.sessions) || !data.sessions.every(isSession)) throw new Error('Invalid attendance backup');
      return restoreSessions(schedule, data.sessions);
    } catch {
      localStorage.setItem(`${STORAGE_KEY}-recovery-${Date.now()}`, raw);
      this.save(schedule);
      return schedule;
    }
  },

  save(sessions: Session[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessions, version: 2 }));
  },

  reset(profile: SemesterProfile): Session[] {
    const codes = new Set(profile.subjects.map(subject => subject.code));
    const otherTerms = this.load().filter(session => !codes.has(session.subjectCode));
    const sessions = [...otherTerms, ...generateSemesterSessions(profile)];
    this.save(sessions);
    return sessions;
  },

  exportData(sessions: Session[]): string {
    return JSON.stringify({ sessions, version: 2 }, null, 2);
  },

  importData(json: string): Session[] | null {
    try {
      const data: StorageData = JSON.parse(json);
      if (!Array.isArray(data.sessions) || !data.sessions.every(isSession)) return null;
      const existing = this.load();
      const byId = new Map(existing.map(session => [session.id, session]));
      for (const imported of data.sessions) {
        const current = byId.get(imported.id);
        if (current?.updatedAt && (!imported.updatedAt || new Date(current.updatedAt) > new Date(imported.updatedAt))) continue;
        if (current && imported.status === 'UNMARKED' && !imported.updatedAt) continue;
        byId.set(imported.id, imported);
      }
      const sessions = Array.from(byId.values());
      this.save(sessions);
      return sessions;
    } catch {
      return null;
    }
  },
};
