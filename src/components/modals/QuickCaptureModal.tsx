import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStudy } from '../../store/StudyContext';
import type { PriorityLevel, TaskCategory } from '../../types/study';

export const QuickCaptureModal: React.FC = () => {
  const { state, quickCaptureOpen, setQuickCaptureOpen, addTask, addNote, todayDate } = useStudy();
  const [mode, setMode] = useState<'task' | 'note' | 'idea' | 'reminder'>('task');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? '');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [deadline, setDeadline] = useState(todayDate);

  if (!quickCaptureOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (mode === 'task' || mode === 'reminder') {
      const category: TaskCategory = mode === 'reminder' ? 'Personal' : 'Study';
      addTask({
        title: title.trim(),
        description: details.trim(),
        subjectId: subjectId || undefined,
        category,
        priority,
        deadline,
        status: 'pending',
        estimatedMinutes: 30,
        actualMinutes: 0,
        tags: mode === 'reminder' ? ['reminder'] : [],
        checklist: [],
        notes: '',
      });
    } else {
      addNote({
        title: title.trim(),
        content: details.trim() || title.trim(),
        category: mode === 'idea' ? 'Ideas' : 'Brain Dump',
        subjectId: subjectId || undefined,
        tags: [mode],
        pinned: false,
        checklist: [],
      });
    }

    setTitle('');
    setDetails('');
    setQuickCaptureOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setQuickCaptureOpen(false)}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bloom-card p-6 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-lg font-semibold">Quick Capture 🌷</h3>
          <button
            type="button"
            onClick={() => setQuickCaptureOpen(false)}
            className="p-1.5 rounded-xl hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          {(['task', 'note', 'idea', 'reminder'] as const).map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setMode(m)}
              className="py-1.5 rounded-xl text-xs font-medium capitalize transition cursor-pointer"
              style={{
                backgroundColor: mode === m ? 'var(--bg-surface)' : 'transparent',
                color: mode === m ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <input
          autoFocus
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={mode === 'task' ? 'What needs to be done?' : 'Capture your thought...'}
          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        />

        <textarea
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Optional details or notes..."
          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-none"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        />

        <div className="grid grid-cols-2 gap-3">
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="px-3 py-2 rounded-xl border text-xs outline-none"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          >
            <option value="">No Subject</option>
            {state.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>

          {(mode === 'task' || mode === 'reminder') && (
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className="px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          )}
        </div>

        {(mode === 'task' || mode === 'reminder') && (
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-secondary)' }}>Deadline</span>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-3 py-1.5 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setQuickCaptureOpen(false)}
            className="px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Save {mode}
          </button>
        </div>
      </form>
    </div>
  );
};
