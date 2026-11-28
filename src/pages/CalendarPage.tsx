import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStudy } from '../store/StudyContext';

export const CalendarPage: React.FC = () => {
  const { state, todayDate, addPlannerBlock } = useStudy();
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(todayDate);
  const [quickEventTitle, setQuickEventTitle] = useState('');

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ iso: null, dayNum: null });
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, dayNum: d });
    }
    return cells;
  }, [year, month]);

  const dayTasks = state.tasks.filter((t) => t.deadline === selectedDay);
  const dayExams = state.exams.filter((e) => e.date === selectedDay);
  const dayBlocks = state.plannerBlocks.filter((b) => b.date === selectedDay);
  const daySessions = state.sessions.filter((s) => s.date === selectedDay);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 lg:pb-8">
      {/* Month Grid (8 cols) */}
      <div className="lg:col-span-8 bloom-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-lg font-semibold">
            {cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setCursor(new Date());
                setSelectedDay(todayDate);
              }}
              className="px-3 py-1 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              Today
            </button>
            <button
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell, i) => {
            if (!cell.iso) return <div key={`empty-${i}`} className="h-16 sm:h-20" />;
            const hasTask = state.tasks.some((t) => t.deadline === cell.iso);
            const hasExam = state.exams.some((e) => e.date === cell.iso);
            const hasSession = state.sessions.some((s) => s.date === cell.iso);
            const selected = selectedDay === cell.iso;
            const isToday = todayDate === cell.iso;

            return (
              <button
                key={cell.iso}
                onClick={() => setSelectedDay(cell.iso!)}
                className="h-16 sm:h-20 p-2 rounded-2xl border flex flex-col justify-between text-left transition cursor-pointer"
                style={{
                  borderColor: selected ? 'var(--accent-primary)' : 'var(--border-soft)',
                  backgroundColor: selected ? 'var(--bg-soft)' : isToday ? 'var(--bg-elevated)' : 'var(--bg-app)',
                }}
              >
                <span className="text-xs font-semibold tabular-nums">{cell.dayNum}</span>
                <div className="flex items-center gap-1">
                  {hasTask && <span className="w-2 h-2 rounded-full bg-pink-400" title="Task due" />}
                  {hasExam && <span className="w-2 h-2 rounded-full bg-amber-400" title="Exam" />}
                  {hasSession && <span className="w-2 h-2 rounded-full bg-emerald-400" title="Study session" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda (4 cols) */}
      <div className="lg:col-span-4 bloom-card p-5 space-y-4 h-fit">
        <h3 className="font-serif-display text-lg font-semibold">Agenda · {selectedDay}</h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!quickEventTitle.trim()) return;
            addPlannerBlock({
              date: selectedDay,
              startHour: 15,
              durationMinutes: 45,
              title: quickEventTitle.trim(),
              type: 'event',
              priority: 'medium',
              completed: false,
            });
            setQuickEventTitle('');
          }}
          className="flex gap-2"
        >
          <input
            value={quickEventTitle}
            onChange={(e) => setQuickEventTitle(e.target.value)}
            placeholder="Add event to this day..."
            className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Add
          </button>
        </form>

        <div className="space-y-3 text-xs">
          {dayExams.map((ex) => (
            <div key={ex.id} className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-peach)' }}>
              <div className="font-semibold">🎓 Exam: {ex.name}</div>
              <div>{ex.time}</div>
            </div>
          ))}
          {dayTasks.map((t) => (
            <div key={t.id} className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-soft)' }}>
              <div className="font-semibold">✅ Task: {t.title}</div>
              <div className="capitalize">{t.status.replace('_', ' ')}</div>
            </div>
          ))}
          {dayBlocks.map((b) => (
            <div key={b.id} className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-lavender)' }}>
              <div className="font-semibold">🗓️ {b.title}</div>
              <div>{b.durationMinutes}m</div>
            </div>
          ))}
          {daySessions.map((s) => (
            <div key={s.id} className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-sage)' }}>
              <div className="font-semibold">🔥 Focus: {s.actualMinutes}m</div>
              <div>{s.goal || 'Completed session'}</div>
            </div>
          ))}
          {dayExams.length + dayTasks.length + dayBlocks.length + daySessions.length === 0 && (
            <p className="py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
              Clear, peaceful day ☁️
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
