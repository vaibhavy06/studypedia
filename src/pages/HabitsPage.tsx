import React, { useMemo, useState } from 'react';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import type { DifficultyLevel, Habit } from '../types/study';

export const HabitsPage: React.FC = () => {
  const { state, todayDate, addHabit, toggleHabitLog, deleteHabit } = useStudy();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Habit['category']>('Study');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');

  const last7Days = useMemo(() => {
    const arr: Array<{ iso: string; label: string }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      arr.push({
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      });
    }
    return arr;
  }, []);

  const doneToday = state.habits.filter((h) => h.logs[todayDate]).length;
  const pctToday = state.habits.length > 0 ? Math.round((doneToday / state.habits.length) * 100) : 0;

  const getStreak = (logs: Record<string, boolean>) => {
    let count = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      if (logs[iso]) count++;
      else if (i > 0) break;
    }
    return count;
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Today's Habits</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">{doneToday} / {state.habits.length}</div>
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Daily Completion</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">{pctToday}%</div>
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Active Habits</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">{state.habits.length}</div>
        </div>
      </div>

      {/* Add Habit */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          addHabit({ title: title.trim(), category, difficulty, targetPerWeek: 7 });
          setTitle('');
        }}
        className="bloom-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New gentle habit (e.g. Read 20 pages, Solve 5 coding problems)..."
          className="sm:col-span-6 px-3.5 py-2 rounded-xl border text-xs outline-none"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Habit['category'])}
          className="sm:col-span-2 px-3 py-2 rounded-xl border text-xs"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        >
          <option value="Study">Study</option>
          <option value="Coding">Coding</option>
          <option value="Health">Health</option>
          <option value="Mindfulness">Mindfulness</option>
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
          className="sm:col-span-2 px-3 py-2 rounded-xl border text-xs"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <button
          type="submit"
          className="sm:col-span-2 px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </form>

      {/* Weekly Habit Grid */}
      <div className="bloom-card p-5 overflow-x-auto">
        <h3 className="font-serif-display text-lg font-semibold mb-4">Weekly Habit Grid</h3>
        <table className="w-full min-w-[560px] text-left border-collapse">
          <thead>
            <tr className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              <th className="pb-3 font-medium">Habit</th>
              {last7Days.map((d) => (
                <th key={d.iso} className="pb-3 text-center font-medium">
                  {d.label}
                </th>
              ))}
              <th className="pb-3 text-center font-medium">Streak</th>
              <th className="pb-3" />
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
            {state.habits.map((h) => {
              const streak = getStreak(h.logs);
              return (
                <tr key={h.id}>
                  <td className="py-3 pr-4">
                    <div className="text-sm font-medium">{h.title}</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {h.category} · {h.difficulty}
                    </div>
                  </td>
                  {last7Days.map((d) => {
                    const checked = !!h.logs[d.iso];
                    return (
                      <td key={d.iso} className="py-3 text-center">
                        <button
                          onClick={() => toggleHabitLog(h.id, d.iso)}
                          aria-label={`Toggle ${h.title} on ${d.iso}`}
                          className="w-7 h-7 rounded-xl border inline-flex items-center justify-center transition cursor-pointer"
                          style={{
                            borderColor: checked ? 'var(--accent-primary)' : 'var(--border-soft)',
                            backgroundColor: checked ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                            color: '#fff',
                          }}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3 text-center text-xs font-semibold tabular-nums">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-soft)' }}>
                      <Flame className="w-3 h-3" /> {streak}d
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button onClick={() => deleteHabit(h.id)} className="p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
