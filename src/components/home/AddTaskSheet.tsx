'use client';

import { useState, useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { useSemester } from '../SemesterProvider';
import { TaskType, TaskPriority, Task } from '@/lib/types';
import { timeUtils } from '@/lib/timeUtils';
import { useTasks } from '../TaskProvider';
import { ManualPlanTaskSheet } from './ManualPlanTaskSheet';
import { LiquidButton } from '../ui/LiquidButton';
import './task-sheet.css';

export function AddTaskSheet({ onClose, taskToEdit }: { onClose: () => void, taskToEdit?: Task }) {
  const { profile } = useSemester();
  const { addTask, updateTask } = useTasks();
  const [mounted, setMounted] = useState(false);
  const [showPlanSheet, setShowPlanSheet] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const formId = useId();

  useEffect(() => { close.current = onClose; }, [onClose]);
  
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    if (!mounted || showPlanSheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close.current();
      }
      if (event.key !== 'Tab') return;
      const controls = Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]') ?? []).filter(el => el.getClientRects().length > 0);
      const first = controls[0], last = controls[controls.length - 1];
      if (!first) return;
      if (event.shiftKey && (document.activeElement === first || !panel.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mounted, showPlanSheet]);

  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [subjectId, setSubjectId] = useState<string>(taskToEdit?.subject_id || '');
  const [type, setType] = useState<TaskType>(taskToEdit?.type || 'STUDY');
  const [priority, setPriority] = useState<TaskPriority>(taskToEdit?.priority || 'MEDIUM');
  
  let initialDueAt = '';
  if (taskToEdit?.due_at) {
    if (timeUtils.isToday(taskToEdit.due_at)) initialDueAt = 'today';
    else if (timeUtils.isTomorrow(taskToEdit.due_at)) initialDueAt = 'tomorrow';
    else initialDueAt = 'custom';
  }
  
  const [dueAtMode, setDueAtMode] = useState<string>(initialDueAt);
  const [customDate, setCustomDate] = useState(taskToEdit?.due_at ? new Date(taskToEdit.due_at).toISOString().split('T')[0] : '');
  const [customTime, setCustomTime] = useState(taskToEdit?.due_at && new Date(taskToEdit.due_at).toTimeString().substring(0, 5) !== '23:59' ? new Date(taskToEdit.due_at).toTimeString().substring(0, 5) : '');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | ''>(taskToEdit?.estimated_minutes || '');
  const [notes, setNotes] = useState(taskToEdit?.notes || '');

  const initialAdvanced = Boolean(taskToEdit && (taskToEdit.type !== 'STUDY' || taskToEdit.notes || taskToEdit.estimated_minutes || initialDueAt === 'custom' || customTime));
  const [isAdvanced, setIsAdvanced] = useState(initialAdvanced);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let finalDueAt = null;
    if (dueAtMode === 'today') {
      const d = new Date();
      d.setHours(23, 59, 59, 999);
      finalDueAt = d.toISOString();
    } else if (dueAtMode === 'tomorrow') {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(23, 59, 59, 999);
      finalDueAt = d.toISOString();
    } else if (dueAtMode === 'custom' && customDate) {
      const d = new Date(customDate);
      if (customTime) {
        const [hours, minutes] = customTime.split(':').map(Number);
        d.setHours(hours, minutes, 0, 0);
      } else {
        d.setHours(23, 59, 59, 999);
      }
      finalDueAt = d.toISOString();
    }

    if (taskToEdit) {
      updateTask(taskToEdit.id, {
        title: title.trim(),
        subject_id: subjectId || null,
        type,
        priority,
        notes: notes.trim() || null,
        due_at: finalDueAt,
        estimated_minutes: typeof estimatedMinutes === 'number' ? estimatedMinutes : null
      });
    } else {
      addTask({
        title: title.trim(),
        subject_id: subjectId || null,
        type,
        priority,
        completed: false,
        completed_at: null,
        notes: notes.trim() || null,
        due_at: finalDueAt,
        estimated_minutes: typeof estimatedMinutes === 'number' ? estimatedMinutes : null
      });
    }

    onClose();
  };

  if (!mounted) return null;

  const content = (
    <div 
      className="fixed inset-0 z-[110] flex sm:items-center items-end justify-center animate-fade-in-up" 
      style={{ animationDuration: '0.2s' }}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
        aria-hidden="true"
      />
      
      {/* Modal / Bottom Sheet */}
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={`${formId}-heading`} className="task-editor relative w-full max-w-lg bg-[#111320] sm:rounded-[28px] rounded-t-[28px] shadow-2xl sm:border border-t border-white/10 slide-up flex flex-col max-h-[90dvh] sm:max-h-[min(760px,85dvh)] min-w-0">
        
        {/* Mobile Drag Handle */}
        <div className="sm:hidden absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/20 rounded-full" />

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden min-h-0">
          
          {/* Header (Sticky) */}
          <div className="task-editor-header shrink-0 pt-8 sm:pt-6 px-6 pb-4 flex items-center justify-between border-b border-white/5">
            <div><p>Your next small win</p><h2 id={`${formId}-heading`}>{taskToEdit ? 'Edit task' : 'New task'}</h2></div>
            <button type="button" onClick={onClose} aria-label="Close dialog" className="text-white/40 hover:text-white/80 transition-colors p-2.5 rounded-lg hover:bg-white/5">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 hide-scrollbar min-h-0">
            {/* Title */}
            <div>
              <input
                type="text"
                aria-label="Task title"
                autoFocus
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent border-b-2 border-white/10 px-0 py-2 text-lg text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 transition-colors"
              />
            </div>

            {/* Quick Controls */}
            <div className="task-editor-chips flex flex-wrap gap-2" aria-label="Quick task settings">
              <button 
                type="button"
                aria-pressed={dueAtMode === 'today'}
                onClick={() => setDueAtMode(dueAtMode === 'today' ? '' : 'today')}
                className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-colors ${
                  dueAtMode === 'today' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10'
                }`}
              >
                Today
              </button>
              <button 
                type="button"
                aria-pressed={dueAtMode === 'tomorrow'}
                onClick={() => setDueAtMode(dueAtMode === 'tomorrow' ? '' : 'tomorrow')}
                className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-colors ${
                  dueAtMode === 'tomorrow' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10'
                }`}
              >
                Tomorrow
              </button>
              <button 
                type="button"
                aria-pressed={priority === 'HIGH'}
                onClick={() => setPriority(priority === 'HIGH' ? 'MEDIUM' : 'HIGH')}
                className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-colors flex items-center gap-1.5 ${
                  priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10'
                }`}
              >
                {priority === 'HIGH' && (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 14a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0-4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0-4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                )}
                High priority
              </button>
            </div>

            {/* Subject Select */}
            <div>
              <label htmlFor={`${formId}-subject`} className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Subject (Optional)</label>
              <div className="relative">
                <select
                  id={`${formId}-subject`}
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 appearance-none text-sm"
                >
                  <option value="">No subject · shared across semesters</option>
                  {profile.subjects.map(s => (
                    <option key={s.code} value={s.code}>{s.code} - {s.name}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white/40">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            <button 
              type="button"
              aria-expanded={isAdvanced}
              aria-controls={`${formId}-options`}
              onClick={() => setIsAdvanced(!isAdvanced)}
              className="task-editor-options-toggle"
            >
              <span>{isAdvanced ? 'Fewer details' : 'Add more details'}</span>
              <svg className={`w-4 h-4 transition-transform duration-300 ${isAdvanced ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isAdvanced && (
              <div id={`${formId}-options`} className="task-editor-details space-y-5 animate-fade-in-up">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor={`${formId}-type`} className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Type</label>
                    <div className="relative">
                      <select
                        id={`${formId}-type`}
                        value={type}
                        onChange={(e) => setType(e.target.value as TaskType)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 appearance-none text-sm"
                      >
                        <option value="STUDY">Study</option>
                        <option value="ASSIGNMENT">Assignment</option>
                        <option value="PRACTICE">Practice</option>
                        <option value="REVISION">Revision</option>
                        <option value="PROJECT">Project</option>
                        <option value="QUIZ_PREP">Quiz Prep</option>
                        <option value="OTHER">Other</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-white/40">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor={`${formId}-estimate`} className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Estimate (Mins)</label>
                    <input
                      type="number"
                      id={`${formId}-estimate`}
                      placeholder="e.g. 60"
                      min="1"
                      value={estimatedMinutes}
                      onChange={(e) => setEstimatedMinutes(e.target.value ? parseInt(e.target.value) : '')}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 text-sm placeholder-white/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label htmlFor={`${formId}-date`} className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Due Date</label>
                    <input
                      type="date"
                      id={`${formId}-date`}
                      value={dueAtMode === 'custom' ? customDate : ''}
                      onChange={(e) => {
                        setDueAtMode('custom');
                        setCustomDate(e.target.value);
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-emerald-500/50 text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor={`${formId}-time`} className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Time</label>
                    <input
                      type="time"
                      id={`${formId}-time`}
                      value={dueAtMode === 'custom' ? customTime : ''}
                      onChange={(e) => {
                        setDueAtMode('custom');
                        setCustomTime(e.target.value);
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-emerald-500/50 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={`${formId}-notes`} className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Notes</label>
                  <textarea
                    id={`${formId}-notes`}
                    placeholder="Any extra details..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 resize-none h-24 text-sm"
                  />
                </div>
              </div>
            )}
            
            {taskToEdit && (
              <div className="pt-4 mt-2 border-t border-white/5">
                <label className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-3">Planning</label>
                <button
                  type="button"
                  onClick={() => setShowPlanSheet(true)}
                  className="w-full py-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Plan Manual Work Session</span>
                </button>
              </div>
            )}
            
            <div className="h-4"></div>
          </div>

          {/* Footer (Sticky) */}
          <div className="shrink-0 p-6 pt-4 bg-[#111320] sm:rounded-b-[28px] border-t border-white/5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <LiquidButton
              type="submit"
              disabled={!title.trim()}
              fullWidth
              className="task-editor-submit"
            >
              {taskToEdit ? 'Save changes' : 'Add task'}
            </LiquidButton>
          </div>
          
        </form>
      </div>
      {showPlanSheet && taskToEdit && (
        <ManualPlanTaskSheet task={taskToEdit} onClose={() => setShowPlanSheet(false)} />
      )}
    </div>
  );

  return createPortal(content, document.body);
}
