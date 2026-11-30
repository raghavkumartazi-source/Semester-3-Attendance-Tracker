'use client';

import { useState } from 'react';
import { createExtraSession, formatDate } from '@/lib/sessions';
import { useSemester } from './SemesterProvider';
import Dialog from './Dialog';
import { useAttendance } from './AttendanceProvider';
import { Subject, ClassType } from '@/lib/types';

interface Props {
  subject: Subject;
  onClose: () => void;
}

export default function AddExtraClassModal({ subject, onClose }: Props) {
  const { addSession, sessions } = useAttendance();
  const { profile } = useSemester();
  const today = formatDate(new Date());
  const [date, setDate] = useState(today < profile.startDate ? profile.startDate : today > profile.endDate ? profile.endDate : today);
  const [error, setError] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [classType, setClassType] = useState<ClassType>(subject.practicals > 0 && (subject.name.includes('Lab') || !subject.lectures) ? 'Lab' : 'Lecture');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (endTime <= startTime) {
      setError('Choose an end time after the start time.');
      return;
    }
    if (sessions.some(session => session.subjectCode === subject.code && session.date === date && session.startTime === startTime)) {
      setError('This class already has a register entry for that date and start time.');
      return;
    }
    const newSession = createExtraSession(subject.code, date, startTime, endTime, classType);
    addSession(newSession);
    onClose();
  };

  return (
    <Dialog label={`Add class for ${subject.name}`} onClose={onClose}>
      <div className="relative w-full overflow-hidden rounded-[24px] border border-white/10 bg-zinc-900/90 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-1">Add class</h2>
          <p className="text-xs text-white/50 mb-6">{subject.name}</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="class-date" className="block text-[10px] font-bold tracking-wider text-white/50 uppercase mb-1.5">
                Date
              </label>
              <input id="class-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="class-start" className="block text-[10px] font-bold tracking-wider text-white/50 uppercase mb-1.5">
                  Start Time
                </label>
                <input id="class-start"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                />
              </div>
              <div>
                <label htmlFor="class-end" className="block text-[10px] font-bold tracking-wider text-white/50 uppercase mb-1.5">
                  End Time
                </label>
                <input id="class-end"
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="class-type" className="block text-[10px] font-bold tracking-wider text-white/50 uppercase mb-1.5">
                Class Type
              </label>
              <select id="class-type"
                value={classType}
                onChange={(e) => setClassType(e.target.value as ClassType)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20 [&>option]:bg-zinc-800"
              >
                <option value="Lecture">Lecture</option>
                <option value="Tutorial">Tutorial</option>
                <option value="Lab">Lab</option>
              </select>
            </div>
            
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <div className="flex gap-3 pt-4 mt-6 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-white text-zinc-900 px-4 py-3 text-sm font-bold transition-all hover:bg-white/90 active:scale-[0.98]"
              >
                Add Class
              </button>
            </div>
          </form>
        </div>
      </div>
    </Dialog>
  );
}
