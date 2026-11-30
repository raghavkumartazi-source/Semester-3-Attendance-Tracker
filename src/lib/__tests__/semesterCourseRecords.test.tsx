import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { MarksProvider, useMarks } from '@/components/MarksProvider';
import { PlannerProvider, usePlanner } from '@/components/PlannerProvider';
import { SemesterProvider, useSemester } from '@/components/SemesterProvider';
import { marksStorage } from '../marksStorage';
import { plannerStorage } from '../plannerStorage';
import type { MarkComponent, ExamSchedule } from '../types';

vi.mock('@/components/AttendanceProvider', () => ({ useAttendance: () => ({ isLoaded: true, user: null }) }));
vi.mock('../supabase', () => ({ supabase: {} }));

const mark: MarkComponent = {
  id: 'old-mark', subject_code: 'EC-201', component_type: 'QUIZ', component_name: 'Quiz',
  weightage: 100, scored: 8, max_marks: 10, date: null, is_published: true, notes: null,
  created_at: '2026-10-01', updated_at: '2026-10-01',
};
const exam: ExamSchedule = {
  id: 'old-exam', subject_code: 'EC-201', exam_type: 'MIDSEM', exam_name: 'Midsem',
  exam_date: '2026-10-01', start_time: null, end_time: null, venue: null, syllabus_coverage: [],
  max_marks: null, weightage: null, is_confirmed: true, created_at: '2026-10-01', updated_at: '2026-10-01',
};

function wrapper({ children }: { children: ReactNode }) {
  return <SemesterProvider><MarksProvider><PlannerProvider>{children}</PlannerProvider></MarksProvider></SemesterProvider>;
}

let dom: JSDOM;
afterEach(() => {
  vi.unstubAllGlobals();
  dom.window.close();
});

describe('semester course records', () => {
  it('keeps legacy records while recording marks and exams in the new semester', () => {
    dom = new JSDOM('', { url: 'http://localhost/' });
    vi.stubGlobal('localStorage', dom.window.localStorage);
    marksStorage.saveComponents([mark]);
    plannerStorage.saveExams([exam]);
    const { result, unmount } = renderHook(() => ({
      marks: useMarks(), planner: usePlanner(), term: useSemester(),
    }), { wrapper });
    expect(result.current.marks.getOverallSummary().subjects).toHaveLength(0);
    expect(result.current.planner.exams).toHaveLength(0);
    act(() => {
      result.current.marks.addComponent({ ...mark, subject_code: 'ME-105' });
      result.current.planner.addExam({ ...exam, subject_code: 'EC-204' });
    });
    expect(result.current.marks.getOverallSummary().total_credits).toBe(1.5);
    expect(result.current.planner.exams.map(row => row.subject_code)).toEqual(['EC-204']);
    act(() => result.current.term.setSemester(3));
    expect(result.current.marks.components).toEqual([mark]);
    expect(result.current.planner.exams).toEqual([exam]);
    expect(marksStorage.loadComponents()).toHaveLength(2);
    expect(plannerStorage.loadExams()).toHaveLength(2);
    unmount();
  });
});
