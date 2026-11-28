import React, { useMemo, useState } from 'react';
import { Check, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { useStudy } from '../store/StudyContext';

export const PlannerPage: React.FC = () => {
  const {
    state,
    todayDate,
    addPlannerBlock,
    updatePlannerBlock,
    deletePlannerBlock,
    generateSmartPlan,
  } = useStudy();

  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [title, setTitle] = useState('');
  const [startHour, setStartHour] = useState(14);
  const [durationMinutes, setDurationMinutes] = useState(50);
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? '');
  const [blockType, setBlockType] = useState<'study' | 'break'>('study');

  // Smart Study Plan Generator
  const [genHours, setGenHours] = useState(4);
  const [genStart, setGenStart] = useState(9);
  const [genSubjects, setGenSubjects] = useState<string[]>(() => state.subjects.slice(0, 3).map((s) => s.id));

  const dayBlocks = useMemo(
    () =>
      state.plannerBlocks
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startHour - b.startHour),
    [state.plannerBlocks, selectedDate]
  );

  const scheduledStudyMins = dayBlocks
    .filter((b) => b.type === 'study')
    .reduce((sum, b) => sum + b.durationMinutes, 0);
  const completedMins = dayBlocks
    .filter((b) => b.type === 'study' && b.completed)
    .reduce((sum, b) => sum + b.durationMinutes, 0);

  const formatHour = (h: number) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  };

  const toggleGenSubject = (id: string) => {
    setGenSubjects((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Selected Date
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mt-1 text-sm font-semibold bg-transparent outline-none"
          />
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Scheduled Study Time
          </div>
          <div className="text-xl font-semibold mt-1 tabular-nums">{(scheduledStudyMins / 60).toFixed(1)} hrs</div>
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Completed Today
          </div>
          <div className="text-xl font-semibold mt-1 tabular-nums">{(completedMins / 60).toFixed(1)} hrs</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Time-Blocking Timeline (7 cols) */}
        <div className="lg:col-span-7 bloom-card p-5 space-y-4">
          <h3 className="font-serif-display text-lg font-semibold">Time-Blocking Schedule</h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              addPlannerBlock({
                date: selectedDate,
                startHour,
                durationMinutes,
                subjectId: blockType === 'study' ? subjectId : undefined,
                title: title.trim(),
                type: blockType,
                priority: 'medium',
                completed: false,
              });
              setTitle('');
            }}
            className="grid grid-cols-2 sm:grid-cols-6 gap-2"
          >
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Block title..."
              className="col-span-2 px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
            <select
              value={startHour}
              onChange={(e) => setStartHour(Number(e.target.value))}
              className="px-2 py-2 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            >
              {Array.from({ length: 16 }, (_, i) => i + 6).map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}:00
                </option>
              ))}
            </select>
            <input
              type="number"
              min={10}
              max={180}
              step={5}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="px-2 py-2 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
            <select
              value={blockType}
              onChange={(e) => setBlockType(e.target.value as 'study' | 'break')}
              className="px-2 py-2 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            >
              <option value="study">Study</option>
              <option value="break">Break</option>
            </select>
            <button
              type="submit"
              className="px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          {blockType === 'study' && (
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            >
              {state.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.icon} {s.name}
                </option>
              ))}
            </select>
          )}

          <div className="space-y-2.5">
            {dayBlocks.length === 0 ? (
              <p className="text-xs py-8 text-center" style={{ color: 'var(--text-secondary)' }}>
                No blocks scheduled for {selectedDate}. Use the Smart Plan Generator →
              </p>
            ) : (
              dayBlocks.map((b) => {
                const sub = state.subjects.find((s) => s.id === b.subjectId);
                return (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                    style={{ backgroundColor: b.type === 'break' ? 'var(--bg-sage)' : 'var(--bg-elevated)' }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => updatePlannerBlock(b.id, { completed: !b.completed })}
                        className="w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer"
                        style={{
                          borderColor: b.completed ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          backgroundColor: b.completed ? 'var(--accent-primary)' : 'transparent',
                          color: '#fff',
                        }}
                      >
                        {b.completed && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div className="min-w-0">
                        <div className={`text-sm font-medium truncate ${b.completed ? 'line-through opacity-60' : ''}`}>
                          {sub ? `${sub.icon} ` : '☕ '}
                          {b.title}
                        </div>
                        <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                          {formatHour(b.startHour)} – {formatHour(b.startHour + b.durationMinutes / 60)} · {b.durationMinutes}m
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deletePlannerBlock(b.id)}
                      className="p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Smart Study Plan Generator (5 cols) */}
        <div className="lg:col-span-5 bloom-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="font-serif-display text-lg font-semibold">Smart Study Plan Generator</h3>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Automatically balances your available hours across subjects weighted by exam proximity, difficulty, and priority — with gentle breaks built in.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold">Available Hours</label>
              <input
                type="number"
                min={1}
                max={12}
                value={genHours}
                onChange={(e) => setGenHours(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold">Start Hour</label>
              <input
                type="number"
                min={5}
                max={20}
                value={genStart}
                onChange={(e) => setGenStart(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold block mb-2">Include Subjects</label>
            <div className="flex flex-wrap gap-2">
              {state.subjects.map((s) => {
                const active = genSubjects.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleGenSubject(s.id)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-soft)',
                      backgroundColor: active ? 'var(--bg-soft)' : 'var(--bg-app)',
                    }}
                  >
                    {s.icon} {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() =>
              generateSmartPlan({
                date: selectedDate,
                availableHours: genHours,
                startHour: genStart,
                subjectIds: genSubjects,
              })
            }
            className="w-full py-2.5 rounded-full text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Wand2 className="w-4 h-4" /> Generate Schedule for {selectedDate}
          </button>
        </div>
      </div>
    </div>
  );
};
