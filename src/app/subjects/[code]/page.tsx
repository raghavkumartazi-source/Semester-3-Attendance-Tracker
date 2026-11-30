'use client';
export const dynamic = 'force-dynamic';
import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAttendance } from '@/components/AttendanceProvider';
import { useSemester } from '@/components/SemesterProvider';
import { SEMESTERS } from '@/lib/config';
import { getSubjectSessions } from '@/lib/sessions';
import AttendanceRegister from '@/components/AttendanceRegister';

export default function SubjectDetailPage() {
  const params = useParams();
  const { profile, setSemester } = useSemester();
  const code = decodeURIComponent(params.code as string);
  const { sessions, updateSessionStatus, isLoaded } = useAttendance();
  const subject = profile.subjects.find(subject => subject.code === code);
  const subjectSessions = useMemo(
    () => getSubjectSessions(sessions, code),
    [sessions, code]
  );

  if (!isLoaded) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading subject register" aria-busy="true">
        <div className="h-36 rounded-[25px] glass-surface" />
        <div className="h-24 rounded-[16px] glass-surface" />
        <div className="h-56 rounded-[20px] glass-surface" />
      </div>
    );
  }

  if (!subject) {
    const other = Object.values(SEMESTERS).find(term => term.subjects.some(subject => subject.code === code));
    return (
      <div className="empty-state">
        <p>{other ? `${code} belongs to Semester ${other.number}.` : 'Subject not found'}</p>
        {other && <button type="button" onClick={() => setSemester(other.number)} className="attendance-back">Open Semester {other.number} register</button>}
        <Link href="/subjects" className="attendance-back">Back to attendance</Link>
      </div>
    );
  }

  return (
    <div className="pb-24">
      {/* Back button */}
      <div className="mb-3">
        <Link href="/subjects" className="attendance-back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to attendance
        </Link>
      </div>

      {/* Register */}
      <AttendanceRegister
        subject={subject}
        sessions={subjectSessions}
        onMarkAttendance={updateSessionStatus}
      />
    </div>
  );
}
