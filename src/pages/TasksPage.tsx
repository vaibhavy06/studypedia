import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import type { PriorityLevel, TaskCategory, TaskStatus } from '../types/study';

const CATEGORIES: TaskCategory[] = [
  'Study',
  'Homework',
  'Assignment',
  'Exam Prep',
  'Project',
  'Revision',
  'Reading',
  'Personal',
];

export const TasksPage: React.FC = () => {
  const { state, todayDate, addTask, updateTask, toggleTaskStatus, deleteTask } = useStudy();
  const [view, setView] = useState<'list' | 'kanban' | 'priority'>('list');
  const [filterStatus, setFilterStatus] = useState<'all' | TaskStatus | 'today'>('all');
  const [search, setSearch] = useState('');

  // Quick Add Task State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Study');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? '');
  const [deadline, setDeadline] = useState(todayDate);

  const filtered = useMemo(
    () =>
      state.tasks.filter((t) => {
        if (filterStatus === 'today' && t.deadline !== todayDate) return false;
        if (filterStatus !== 'all' && filterStatus !== 'today' && t.status !== filterStatus) return false;
        if (search.trim() && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      }),
    [state.tasks, filterStatus, search, todayDate]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      description: '',
      subjectId: subjectId || undefined,
      category,
      priority,
      deadline,
      status: 'pending',
      estimatedMinutes: 45,
      actualMinutes: 0,
      tags: [],
      checklist: [],
      notes: '',
    });
    setTitle('');
  };

  const renderTaskCard = (task: (typeof state.tasks)[number]) => {
    const sub = state.subjects.find((s) => s.id === task.subjectId);
    const done = task.status === 'completed';
    return (
      <div
        key={task.id}
        className="p-3.5 rounded-2xl flex items-start justify-between gap-3 transition"
        style={{ backgroundColor: 'var(--bg-elevated)' }}
      >
        <div className="flex items-start gap-3 min-w-0">
          <button
            onClick={() => toggleTaskStatus(task.id)}
            className="mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              borderColor: done ? 'var(--accent-primary)' : 'var(--text-secondary)',
              backgroundColor: done ? 'var(--accent-primary)' : 'transparent',
              color: '#fff',
            }}
          >
            {done && <Check className="w-3.5 h-3.5" />}
          </button>
          <div className="min-w-0">
            <div className={`text-sm font-medium ${done ? 'line-through opacity-60' : ''}`}>{task.title}</div>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {sub && (
                <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-surface)' }}>
                  {sub.icon} {sub.name}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-soft)' }}>
                {task.category}
              </span>
              <span className="capitalize">{task.priority}</span>
              <span>· Due {task.deadline}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <select
            value={task.status}
            onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}
            className="text-[11px] px-2 py-1 rounded-full border"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <button onClick={() => deleteTask(task.id)} className="p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['list', 'kanban', 'priority'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer"
              style={{
                backgroundColor: view === v ? 'var(--bg-soft)' : 'var(--bg-surface)',
                border: '1px solid var(--border-soft)',
              }}
            >
              {v} View
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border" style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}>
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="bg-transparent text-xs outline-none w-32 sm:w-44"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
            className="px-3 py-1.5 rounded-full border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}
          >
            <option value="all">All</option>
            <option value="today">Today</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Add Task Bar */}
      <form onSubmit={handleCreate} className="bloom-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new study task, assignment, or reading..."
          className="sm:col-span-4 px-3.5 py-2 rounded-xl border text-xs outline-none"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        />
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        >
          <option value="">No Subject</option>
          {state.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.icon} {s.name}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TaskCategory)}
          className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as PriorityLevel)}
          className="sm:col-span-1 px-2 py-2 rounded-xl border text-xs"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        >
          <option value="low">Low</option>
          <option value="medium">Med</option>
          <option value="high">High</option>
        </select>
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        />
        <button
          type="submit"
          className="sm:col-span-1 px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {/* Views */}
      {view === 'list' && (
        <div className="bloom-card p-5 space-y-2.5">
          {filtered.length === 0 ? (
            <p className="text-xs py-8 text-center" style={{ color: 'var(--text-secondary)' }}>
              No tasks found. Add one above to get started 🌷
            </p>
          ) : (
            filtered.map(renderTaskCard)
          )}
        </div>
      )}

      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(['pending', 'in_progress', 'completed'] as const).map((col) => {
            const colTasks = filtered.filter((t) => t.status === col);
            return (
              <div key={col} className="bloom-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-base font-semibold capitalize">{col.replace('_', ' ')}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full tabular-nums" style={{ backgroundColor: 'var(--bg-soft)' }}>
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">{colTasks.map(renderTaskCard)}</div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'priority' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(['high', 'medium', 'low'] as const).map((prio) => {
            const pTasks = filtered.filter((t) => t.priority === prio);
            return (
              <div key={prio} className="bloom-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-base font-semibold capitalize">{prio} Priority</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full tabular-nums" style={{ backgroundColor: 'var(--bg-soft)' }}>
                    {pTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">{pTasks.map(renderTaskCard)}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
