import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { storage } from '../storage';
import { SEMESTERS } from '../config';
import { createExtraSession, generateSemesterSessions } from '../sessions';

let dom: JSDOM;
beforeEach(() => {
  dom = new JSDOM('', { url: 'http://localhost/' });
  vi.stubGlobal('localStorage', dom.window.localStorage);
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  dom.window.close();
});

describe('attendance persistence', () => {
  it('keeps edit timestamps when the generated timetable is rebuilt', () => {
    const [first] = generateSemesterSessions(SEMESTERS[3]);
    storage.save([{ ...first, status: 'ABSENT', updatedAt: '2026-10-07T08:00:00.000Z' }]);
    expect(storage.load().find(s => s.id === first.id)).toMatchObject({ status: 'ABSENT', updatedAt: '2026-10-07T08:00:00.000Z' });
  });

  it('preserves a timestamped undo across reloads', () => {
    const [first] = generateSemesterSessions(SEMESTERS[3]);
    storage.save([{ ...first, status: 'UNMARKED', updatedAt: '2026-10-07T09:00:00.000Z' }]);
    expect(storage.load().find(s => s.id === first.id)).toMatchObject({ status: 'UNMARKED', updatedAt: '2026-10-07T09:00:00.000Z' });
  });

  it('retains a new manual class when importing a third-semester backup and resetting the archive', () => {
    const [oldClass] = generateSemesterSessions(SEMESTERS[3]);
    const next = { ...createExtraSession('EC-204', '2027-01-05', '11:00', '12:00', 'Lecture'), status: 'PRESENT' as const };
    storage.save([next]);
    const backup = storage.exportData([{ ...oldClass, status: 'ABSENT' }]);
    const imported = storage.importData(backup)!;
    expect(imported.find(session => session.id === oldClass.id)?.status).toBe('ABSENT');
    expect(imported.find(session => session.id === next.id)).toEqual(next);
    storage.reset(SEMESTERS[3]);
    expect(storage.load().find(session => session.id === oldClass.id)?.status).toBe('UNMARKED');
    expect(storage.load().find(session => session.id === next.id)).toEqual(next);
  });

  it('retains historical attendance after a current semester reset, including removed timetable slots', () => {
    const [first] = generateSemesterSessions(SEMESTERS[3]);
    const retired = { ...first, id: '2026-09-09-EC-201-10:15', subjectCode: 'EC-201', status: 'ABSENT' as const };
    storage.save([retired, createExtraSession('ME-105', '2027-03-01', '11:00', '14:00', 'Lab')]);
    const after = storage.reset(SEMESTERS[4]);
    expect(after.find(session => session.id === retired.id)).toEqual(retired);
    expect(after.some(session => session.subjectCode === 'ME-105')).toBe(false);
  });

  it('keeps a recoverable copy when saved JSON cannot be read', () => {
    localStorage.setItem('attendance-tracker-v1', '{broken existing data');
    expect(storage.load().length).toBeGreaterThan(0);
    const recoveryKey = Object.keys(localStorage).find(k => k.startsWith('attendance-tracker-v1-recovery-'));
    expect(recoveryKey).toBeDefined();
    expect(localStorage.getItem(recoveryKey!)).toBe('{broken existing data');
  });
});
