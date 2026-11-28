import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStudy } from '../store/StudyContext';

export const AnalyticsPage: React.FC = () => {
  const {
    state,
    todayDate,
    currentStreak,
    productivityScore,
    productivityBreakdown,
    productivityFeedback,
  } = useStudy();

  const [range, setRange] = useState<'7d' | '30d' | 'all'>('7d');

  const filteredSessions = useMemo(() => {
    if (range === 'all') return state.sessions;
    const days = range === '7d' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return state.sessions.filter((s) => s.date >= cutoffStr);
  }, [state.sessions, range]);

  const totalHours = (filteredSessions.reduce((s, x) => s + x.actualMinutes, 0) / 60).toFixed(1);
  const avgScore =
    filteredSessions.length > 0
      ? Math.round(filteredSessions.reduce((s, x) => s + x.focusScore, 0) / filteredSessions.length)
      : 100;

  // Daily trend chart
  const trendData = useMemo(() => {
    const days = range === '30d' ? 14 : 7;
    const arr: Array<{ date: string; minutes: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const mins = filteredSessions.filter((s) => s.date === iso).reduce((sum, s) => sum + s.actualMinutes, 0);
      arr.push({ date: iso.slice(5), minutes: mins });
    }
    return arr;
  }, [filteredSessions, range]);

  // Subject distribution
  const subjectPieData = useMemo(() => {
    const map = new Map<string, number>();
    filteredSessions.forEach((s) => {
      const key = s.subjectId || 'general';
      map.set(key, (map.get(key) ?? 0) + s.actualMinutes);
    });
    return Array.from(map.entries()).map(([id, mins]) => {
      const sub = state.subjects.find((x) => x.id === id);
      return {
        name: sub ? sub.name : 'General',
        value: mins,
        color: sub ? sub.color : '#C5B4EF',
      };
    });
  }, [filteredSessions, state.subjects]);

  // Study DNA: best hour & top subject
  const studyDna = useMemo(() => {
    const hourBuckets: Record<number, number> = {};
    filteredSessions.forEach((s) => {
      const h = new Date(s.completedAt).getHours();
      hourBuckets[h] = (hourBuckets[h] ?? 0) + s.actualMinutes;
    });
    let bestHour = 9;
    let bestMins = -1;
    Object.entries(hourBuckets).forEach(([h, m]) => {
      if (m > bestMins) {
        bestMins = m;
        bestHour = Number(h);
      }
    });
    const topSubject = [...subjectPieData].sort((a, b) => b.value - a.value)[0];
    return {
      peakWindow: `${String(bestHour).padStart(2, '0')}:00 – ${String((bestHour + 1) % 24).padStart(2, '0')}:00`,
      topSubject: topSubject?.name ?? 'Balanced',
    };
  }, [filteredSessions, subjectPieData]);

  // 28-day heatmap
  const heatmapDays = useMemo(() => {
    const arr: Array<{ iso: string; mins: number }> = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const mins = state.sessions.filter((s) => s.date === iso).reduce((sum, s) => sum + s.actualMinutes, 0);
      arr.push({ iso, mins });
    }
    return arr;
  }, [state.sessions]);

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Date Filter */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-serif-display text-xl font-semibold">Study Analytics & Study DNA 📊</h3>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            100% derived from your recorded sessions, tasks, habits, and revisions as of {todayDate}.
          </p>
        </div>
        <div className="flex gap-1.5">
          {(
            [
              { id: '7d', label: 'This Week' },
              { id: '30d', label: 'Last 30 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: range === r.id ? 'var(--bg-soft)' : 'var(--bg-surface)',
                border: '1px solid var(--border-soft)',
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Total Focus Hours</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">{totalHours}h</div>
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Sessions Completed</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">{filteredSessions.length}</div>
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Avg Focus Score</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">{avgScore}%</div>
        </div>
        <div className="bloom-card p-4">
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Study Streak</div>
          <div className="text-2xl font-semibold mt-1 tabular-nums">🔥 {currentStreak}d</div>
        </div>
      </div>

      {/* Productivity Score & Study DNA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bloom-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif-display text-base font-semibold">Productivity Score Breakdown</h4>
            <span className="text-lg font-bold tabular-nums">{productivityScore}/100</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {productivityFeedback}
          </p>
          <div className="space-y-2.5">
            {[
              { label: 'Focus Sessions (30%)', val: productivityBreakdown.focus },
              { label: 'Task Completion (25%)', val: productivityBreakdown.tasks },
              { label: 'Habit Consistency (20%)', val: productivityBreakdown.habits },
              { label: 'Syllabus Progress (15%)', val: productivityBreakdown.syllabus },
              { label: 'Revision Queue (10%)', val: productivityBreakdown.revision },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs mb-1 tabular-nums">
                  <span>{row.label}</span>
                  <span className="font-semibold">{row.val}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <div className="h-full rounded-full" style={{ width: `${row.val}%`, backgroundColor: 'var(--accent-primary)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bloom-card p-5 space-y-4" style={{ backgroundColor: 'var(--bg-lavender)' }}>
          <h4 className="font-serif-display text-base font-semibold">Your Study DNA 🧬</h4>
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-2xl bg-white/75" style={{ color: '#353535' }}>
              <div className="opacity-70">Peak Focus Window</div>
              <div className="text-base font-semibold mt-0.5 tabular-nums">{studyDna.peakWindow}</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/75" style={{ color: '#353535' }}>
              <div className="opacity-70">Most Studied Subject</div>
              <div className="text-base font-semibold mt-0.5">{studyDna.topSubject}</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/75" style={{ color: '#353535' }}>
              <div className="opacity-70">28-Day Consistency Heatmap</div>
              <div className="grid grid-cols-7 gap-1.5 mt-2">
                {heatmapDays.map((d) => {
                  const opacity = d.mins === 0 ? 0.15 : d.mins < 30 ? 0.4 : d.mins < 90 ? 0.7 : 1;
                  return (
                    <div
                      key={d.iso}
                      title={`${d.iso}: ${d.mins}m`}
                      className="h-5 rounded-md"
                      style={{ backgroundColor: '#E88CA5', opacity }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bloom-card p-5 space-y-3">
          <h4 className="font-serif-display text-base font-semibold">Daily Focus Minutes</h4>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={34} />
                <Tooltip />
                <Area type="monotone" dataKey="minutes" stroke="var(--accent-primary)" fill="var(--bg-soft)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bloom-card p-5 space-y-3">
          <h4 className="font-serif-display text-base font-semibold">Subject Distribution</h4>
          <div className="h-60">
            {subjectPieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                Complete a focus session to see subject breakdown.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={subjectPieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {subjectPieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
