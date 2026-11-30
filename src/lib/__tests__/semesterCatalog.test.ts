import { describe, expect, it } from 'vitest';
import { ALL_SUBJECTS, CURRENT_SEMESTER, SEMESTERS } from '../config';

describe('semester catalog', () => {
  it('uses the nine registered courses and their official credits for Semester 4', () => {
    const { subjects } = SEMESTERS[CURRENT_SEMESTER];
    expect(CURRENT_SEMESTER).toBe(4);
    expect(subjects.map(({ code, credits }) => [code, credits])).toEqual([
      ['EC-204', 3], ['EC-211', 4], ['EC-241', 3],
      ['EC-271', 1], ['EC-272', 1], ['EC-273', 1],
      ['EC-291', 3], ['ME-101', 4], ['ME-105', 1.5],
    ]);
    expect(subjects.reduce((sum, subject) => sum + (subject.credits ?? 0), 0)).toBe(21.5);
    expect(subjects.find(subject => subject.code === 'EC-271')).toMatchObject({
      lectures: 3, tutorials: 0, practicals: 2, credits: 1,
    });
  });

  it('retains the Semester 3 timetable and keeps the two catalogs distinct', () => {
    const archive = SEMESTERS[3];
    expect(archive.subjects).toHaveLength(8);
    expect(archive.timetable.length).toBeGreaterThan(0);
    expect(archive.timetable.every(slot => archive.subjects.some(subject => subject.code === slot.subjectCode))).toBe(true);
    expect(new Set(ALL_SUBJECTS.map(subject => subject.code)).size).toBe(17);
    expect(SEMESTERS[4].timetable).toEqual([]);
  });
});
