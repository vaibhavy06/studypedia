import React, { useState } from 'react';
import { Calendar, Plus, Target, Trash2 } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import type { Goal, PriorityLevel } from '../types/study';

export const GoalsExamsPage: React.FC = () => {
  const { state, todayDate, addGoal, updateGoal, deleteGoal, addExam, deleteExam } = useStudy();

  // New Goal
  const [gTitle, setGTitle] = useState('');
  const [gTarget, setGTarget] = useState(20);
  const [gUnit, setGUnit] = useState('hrs');
  const [gCategory, setGCategory] = useState<Goal['category']>('Academic');
  const gDeadline = todayDate;

  // New Exam
  const [eName, setEName] = useState('');
  const [eSubId, setESubId] = useState(state.subjects[0]?.id ?? '');
  const [eDate, setEDate] = useState(todayDate);
  const [eTime, setETime] = useState('09:30 AM');
  const [eVenue, setEVenue] = useState('');
  const ePriority: PriorityLevel = 'high';

  return (
    <div className="space-y-8 pb-20 lg:pb-8">
      {/* Exam Countdowns */}
      <section className="space-y-4">
        <h3 className="font-serif-display text-xl font-semibold flex items-center gap-2">
          <Calendar className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} /> Exam Countdown
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!eName.trim()) return;
            addExam({
              name: eName.trim(),
              subjectId: eSubId,
              date: eDate,
              time: eTime,
              venue: eVenue.trim() || undefined,
              syllabusNotes: '',
              priority: ePriority,
            });
            setEName('');
            setEVenue('');
          }}
          className="bloom-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <input
            value={eName}
            onChange={(e) => setEName(e.target.value)}
            placeholder="Exam name (e.g. OS End-Sem)"
            className="sm:col-span-3 px-3 py-2 rounded-xl border text-xs outline-none"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <select
            value={eSubId}
            onChange={(e) => setESubId(e.target.value)}
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          >
            {state.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={eDate}
            onChange={(e) => setEDate(e.target.value)}
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <input
            value={eTime}
            onChange={(e) => setETime(e.target.value)}
            placeholder="Time"
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <input
            value={eVenue}
            onChange={(e) => setEVenue(e.target.value)}
            placeholder="Venue (optional)"
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <button
            type="submit"
            className="sm:col-span-1 px-3 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            + Add
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {state.exams.map((exam) => {
            const sub = state.subjects.find((s) => s.id === exam.subjectId);
            const daysLeft = Math.max(
              0,
              Math.ceil((new Date(exam.date).getTime() - new Date(todayDate).getTime()) / 86400000)
            );
            const topics = state.topics.filter((t) => t.subjectId === exam.subjectId);
            const done = topics.filter((t) => t.status === 'completed').length;
            const sylPct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;

            return (
              <div key={exam.id} className="bloom-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {sub?.icon} {sub?.name}
                    </div>
                    <h4 className="font-serif-display text-base font-semibold mt-0.5">{exam.name}</h4>
                  </div>
                  <div className="text-center px-3 py-1.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-soft)' }}>
                    <div className="text-lg font-bold tabular-nums leading-none">{daysLeft}</div>
                    <div className="text-[10px]">days</div>
                  </div>
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  📅 {exam.date} · ⏰ {exam.time} {exam.venue ? `· 📍 ${exam.venue}` : ''}
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span>Syllabus Prep</span>
                    <span>{sylPct}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full" style={{ width: `${sylPct}%`, backgroundColor: 'var(--accent-primary)' }} />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button onClick={() => deleteExam(exam.id)} className="text-[11px] opacity-60 hover:opacity-100 flex items-center gap-1 cursor-pointer">
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Academic & Personal Goals */}
      <section className="space-y-4">
        <h3 className="font-serif-display text-xl font-semibold flex items-center gap-2">
          <Target className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} /> Academic & Personal Goals
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!gTitle.trim()) return;
            addGoal({
              title: gTitle.trim(),
              category: gCategory,
              target: gTarget,
              current: 0,
              unit: gUnit,
              deadline: gDeadline,
              priority: 'medium',
              milestones: [],
            });
            setGTitle('');
          }}
          className="bloom-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <input
            value={gTitle}
            onChange={(e) => setGTitle(e.target.value)}
            placeholder="Goal title (e.g. Study 40 hours this week, Read 2 books)..."
            className="sm:col-span-4 px-3 py-2 rounded-xl border text-xs outline-none"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <select
            value={gCategory}
            onChange={(e) => setGCategory(e.target.value as Goal['category'])}
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          >
            <option value="Academic">Academic</option>
            <option value="Coding">Coding</option>
            <option value="Reading">Reading</option>
            <option value="Consistency">Consistency</option>
            <option value="Personal">Personal</option>
          </select>
          <input
            type="number"
            min={1}
            value={gTarget}
            onChange={(e) => setGTarget(Number(e.target.value))}
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <input
            value={gUnit}
            onChange={(e) => setGUnit(e.target.value)}
            placeholder="Unit (hrs, pages)"
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
          />
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus className="w-3.5 h-3.5" /> Add Goal
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.goals.map((g) => {
            const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
            return (
              <div key={g.id} className="bloom-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-lavender)' }}>
                      {g.category}
                    </span>
                    <h4 className="font-serif-display text-base font-semibold mt-1.5">{g.title}</h4>
                  </div>
                  <button onClick={() => deleteGoal(g.id)} className="p-1 opacity-50 hover:opacity-100 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 tabular-nums">
                    <span>
                      {g.current} / {g.target} {g.unit}
                    </span>
                    <span className="font-semibold">{pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: 'var(--accent-primary)' }} />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Deadline: {g.deadline}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateGoal(g.id, { current: Math.max(0, g.current - 1) })}
                      className="px-2.5 py-1 rounded-full text-xs cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-elevated)' }}
                    >
                      -1
                    </button>
                    <button
                      onClick={() => updateGoal(g.id, { current: Math.min(g.target, g.current + 1) })}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    >
                      +1 {g.unit}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
