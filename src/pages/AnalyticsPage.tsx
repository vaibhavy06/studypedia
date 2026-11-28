import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  Leaf,
  LineChart,
  PieChart as PieChartIcon,
  Repeat,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import type { FocusSession } from '../types/study';

type RangeId = 'today' | '7d' | '30d' | '90d';
const RANGES: Array<{ id: RangeId; label: string; days: number }> = [
  { id: 'today', label: 'Today', days: 0 },
  { id: '7d', label: '7 Days', days: 7 },
  { id: '30d', label: '30 Days', days: 30 },
  { id: '90d', label: '90 Days', days: 90 },
];

const WEIGHTS = [
  { key: 'focus' as const, label: 'Focus Sessions', weight: 0.3, color: 'var(--accent-primary)' },
  { key: 'tasks' as const, label: 'Task Completion', weight: 0.25, color: 'var(--accent-secondary)' },
  { key: 'habits' as const, label: 'Habit Consistency', weight: 0.2, color: 'var(--bg-sage)' },
  { key: 'syllabus' as const, label: 'Syllabus Progress', weight: 0.15, color: 'var(--bg-peach)' },
  { key: 'revision' as const, label: 'Revision Completion', weight: 0.1, color: 'var(--bg-lavender)' },
];

const addDays = (dateStr: string, days: number): string => {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const fmtHours = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const Card: React.FC<{ title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode; className?: string }> = ({
  title,
  subtitle,
  icon,
  children,
  className = '',
}) => (
  <section className={`bloom-card p-5 space-y-4 ${className}`}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-[15px] font-semibold flex items-center gap-2">
          {icon}
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
    {children}
  </section>
);

const EmptyState: React.FC<{ message: string; icon?: React.ReactNode }> = ({ message, icon }) => (
  <div className="h-full min-h-[140px] flex flex-col items-center justify-center gap-2 text-center px-4">
    <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--bg-soft)', color: 'var(--accent-primary)' }}>
      {icon ?? <Leaf className="w-5 h-5" />}
    </div>
    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
      {message}
    </p>
  </div>
);

const ScoreRing: React.FC<{ score: number; size?: number }> = ({ score, size = 148 }) => {
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums">{score}</span>
        <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
          / 100
        </span>
      </div>
    </div>
  );
};

const ChartTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string; color?: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-xl text-xs shadow-lg" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-soft)' }}>
      {label && <div className="font-semibold mb-0.5">{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="tabular-nums" style={{ color: p.color ?? 'var(--text-primary)' }}>
          {p.name ?? 'Value'}: {fmtHours(p.value)}
        </div>
      ))}
    </div>
  );
};

export const AnalyticsPage: React.FC = () => {
  const {
    state,
    todayDate,
    currentStreak,
    bestStreak,
    productivityScore,
    productivityBreakdown,
    productivityFeedback,
  } = useStudy();

  const [range, setRange] = useState<RangeId>('7d');
  const rangeCfg = RANGES.find((r) => r.id === range) ?? RANGES[1];

  const filteredSessions = useMemo(() => {
    if (range === 'today') return state.sessions.filter((s) => s.date === todayDate);
    const cutoff = addDays(todayDate, -(rangeCfg.days - 1));
    return state.sessions.filter((s) => s.date >= cutoff && s.date <= todayDate);
  }, [state.sessions, range, rangeCfg.days, todayDate]);

  const totalMinutes = filteredSessions.reduce((s, x) => s + x.actualMinutes, 0);
  const avgFocusScore =
    filteredSessions.length > 0
      ? Math.round(filteredSessions.reduce((s, x) => s + x.focusScore, 0) / filteredSessions.length)
      : 0;

  const hasAnyData =
    state.sessions.length > 0 || state.tasks.length > 0 || state.habits.length > 0 || state.topics.length > 0;

  // 1. Daily activity within selected range
  const dailyActivity = useMemo(() => {
    if (range === 'today') {
      return [{ label: 'Today', minutes: totalMinutes }];
    }
    const arr: Array<{ label: string; minutes: number }> = [];
    const days = Math.min(rangeCfg.days, 30);
    const start = rangeCfg.days - days;
    for (let i = start; i >= 0; i--) {
      const iso = addDays(todayDate, -i);
      const mins = state.sessions
        .filter((s) => s.date === iso)
        .reduce((sum, s) => sum + s.actualMinutes, 0);
      arr.push({ label: iso.slice(5), minutes: mins });
    }
    return arr;
  }, [state.sessions, range, rangeCfg.days, todayDate, totalMinutes]);

  // 2. Weekly focus trends — last 8 ISO weeks
  const weeklyTrends = useMemo(() => {
    const weeks: Array<{ label: string; minutes: number }> = [];
    const now = new Date(`${todayDate}T12:00:00`);
    for (let w = 7; w >= 0; w--) {
      const end = new Date(now);
      end.setDate(end.getDate() - w * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      const startStr = start.toISOString().slice(0, 10);
      const endStr = end.toISOString().slice(0, 10);
      const mins = state.sessions
        .filter((s) => s.date >= startStr && s.date <= endStr)
        .reduce((sum, s) => sum + s.actualMinutes, 0);
      weeks.push({
        label: `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        minutes: mins,
      });
    }
    return weeks;
  }, [state.sessions, todayDate]);

  // 3. Monthly study performance — last 6 months
  const monthlyPerformance = useMemo(() => {
    const months: Array<{ label: string; minutes: number }> = [];
    const now = new Date(`${todayDate}T12:00:00`);
    for (let m = 5; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const mins = state.sessions
        .filter((s) => s.date.startsWith(key))
        .reduce((sum, s) => sum + s.actualMinutes, 0);
      months.push({ label: d.toLocaleDateString('en-US', { month: 'short' }), minutes: mins });
    }
    return months;
  }, [state.sessions, todayDate]);

  // 4. Subject distribution (filtered range)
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

  // 5. Recent session history
  const recentSessions = useMemo(
    () =>
      [...state.sessions]
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
        .slice(0, 6),
    [state.sessions]
  );

  const sessionSubjectName = (s: FocusSession) =>
    state.subjects.find((x) => x.id === s.subjectId)?.name ?? 'General';

  // 6. Task completion
  const taskStats = useMemo(() => {
    const total = state.tasks.length;
    const done = state.tasks.filter((t) => t.status === 'completed').length;
    const inProgress = state.tasks.filter((t) => t.status === 'in_progress').length;
    const pending = state.tasks.filter((t) => t.status === 'pending').length;
    const overdue = state.tasks.filter((t) => t.status !== 'completed' && t.deadline < todayDate).length;
    const doneInRange = state.tasks.filter(
      (t) => t.completedAt && t.completedAt >= addDays(todayDate, -(rangeCfg.days || 0))
    ).length;
    return { total, done, inProgress, pending, overdue, doneInRange, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [state.tasks, todayDate, rangeCfg.days]);

  // 7. Habit consistency (last 7 days per habit)
  const habitStats = useMemo(() => {
    const weekAgo = addDays(todayDate, -6);
    return state.habits.map((h) => {
      const logged = Object.keys(h.logs).filter((d) => h.logs[d] && d >= weekAgo && d <= todayDate).length;
      return { id: h.id, title: h.title, pct: Math.round((logged / 7) * 100), logged };
    });
  }, [state.habits, todayDate]);

  // 8. Streaks + 28-day heatmap
  const heatmapDays = useMemo(() => {
    const arr: Array<{ iso: string; mins: number }> = [];
    for (let i = 27; i >= 0; i--) {
      const iso = addDays(todayDate, -i);
      const mins = state.sessions
        .filter((s) => s.date === iso)
        .reduce((sum, s) => sum + s.actualMinutes, 0);
      arr.push({ iso, mins });
    }
    return arr;
  }, [state.sessions, todayDate]);

  const activeDaysInRange = useMemo(() => {
    const set = new Set(filteredSessions.map((s) => s.date));
    return set.size;
  }, [filteredSessions]);

  return (
    <div className="space-y-6 pb-24 lg:pb-8">
      {/* Header + segmented filter */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Your study activity, computed live from real records.
          </p>
        </div>
        <div className="ios-segmented" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              aria-pressed={range === r.id}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {!hasAnyData && (
        <div className="bloom-card p-8 text-center space-y-2">
          <div className="text-4xl">📊</div>
          <h2 className="text-lg font-semibold">Your analytics will bloom here 🌱</h2>
          <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Complete a focus session, finish a task, or log a habit — every chart below fills in with your real activity. Nothing here is made up.
          </p>
        </div>
      )}

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Study Time', value: fmtHours(totalMinutes), icon: <Clock className="w-4 h-4" />, tint: 'var(--bg-soft)' },
          { label: 'Sessions', value: String(filteredSessions.length), icon: <Flame className="w-4 h-4" />, tint: 'var(--bg-peach)' },
          { label: 'Avg Focus Score', value: filteredSessions.length ? `${avgFocusScore}%` : '—', icon: <Award className="w-4 h-4" />, tint: 'var(--bg-lavender)' },
          { label: 'Active Days', value: String(activeDaysInRange), icon: <TrendingUp className="w-4 h-4" />, tint: 'var(--bg-sage)' },
        ].map((k) => (
          <div key={k.label} className="bloom-card p-4 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: k.tint, color: 'var(--text-primary)' }}>
              {k.icon}
            </span>
            <div className="min-w-0">
              <div className="text-xl font-bold tabular-nums leading-tight">{k.value}</div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Productivity overview + score breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card
          title="Productivity Score"
          subtitle={productivityFeedback}
          icon={<Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
          className="lg:col-span-5"
        >
          <div className="flex items-center gap-5">
            <ScoreRing score={productivityScore} />
            <div className="space-y-2 text-xs min-w-0">
              <div className="flex justify-between gap-6"><span style={{ color: 'var(--text-secondary)' }}>Score</span><span className="font-semibold tabular-nums">{productivityScore}/100</span></div>
              <div className="flex justify-between gap-6"><span style={{ color: 'var(--text-secondary)' }}>Streak</span><span className="font-semibold tabular-nums">{currentStreak}d · best {bestStreak}d</span></div>
              <div className="flex justify-between gap-6"><span style={{ color: 'var(--text-secondary)' }}>Weekly goal</span><span className="font-semibold tabular-nums">{state.settings.weeklyGoalHours}h</span></div>
            </div>
          </div>
          {!hasAnyData && (
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Score = Focus×0.30 + Tasks×0.25 + Habits×0.20 + Syllabus×0.15 + Revision×0.10 — all zeros until you begin.
            </p>
          )}
        </Card>

        <Card
          title="Score Breakdown"
          subtitle="Weighted contribution of each activity type"
          icon={<BarChart3 className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />}
          className="lg:col-span-7"
        >
          <div className="space-y-3">
            {WEIGHTS.map((w) => {
              const val = productivityBreakdown[w.key];
              const contribution = Math.round(val * w.weight);
              return (
                <div key={w.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{w.label}</span>
                    <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {val}/100 × {Math.round(w.weight * 100)}% = <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{contribution} pts</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${val}%`, backgroundColor: w.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Daily + Weekly activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card
          title="Daily Study Activity"
          subtitle={range === '90d' ? 'Last 30 days shown' : `Minutes studied per day · ${rangeCfg.label}`}
          icon={<LineChart className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
          className="lg:col-span-7"
        >
          {filteredSessions.length === 0 ? (
            <EmptyState message="No study sessions in this period yet." />
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyActivity} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border-soft)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={36} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--bg-elevated)' }} />
                  <Bar dataKey="minutes" fill="var(--accent-primary)" radius={[6, 6, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Weekly Focus Trends"
          subtitle="Study minutes per week · last 8 weeks"
          icon={<TrendingUp className="w-4 h-4" style={{ color: 'var(--bg-sage)' }} />}
          className="lg:col-span-5"
        >
          {state.sessions.length === 0 ? (
            <EmptyState message="Weekly trends appear after your first session." />
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyTrends} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border-soft)" />
                  <XAxis dataKey="label" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} interval={1} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={36} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--bg-elevated)' }} />
                  <Bar dataKey="minutes" fill="#6ea47b" radius={[6, 6, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Monthly + Subject distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card
          title="Monthly Study Performance"
          subtitle="Total minutes per month · last 6 months"
          icon={<BarChart3 className="w-4 h-4" style={{ color: 'var(--bg-peach)' }} />}
          className="lg:col-span-7"
        >
          {state.sessions.length === 0 ? (
            <EmptyState message="Monthly performance builds over time." />
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyPerformance} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border-soft)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={36} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--bg-elevated)' }} />
                  <Bar dataKey="minutes" fill="var(--accent-secondary)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Subject Distribution"
          subtitle="Share of focus time by subject"
          icon={<PieChartIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
          className="lg:col-span-5"
        >
          {subjectPieData.length === 0 ? (
            <EmptyState message="Tag sessions with a subject to see the split." />
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={subjectPieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3} strokeWidth={0}>
                    {subjectPieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {subjectPieData.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {subjectPieData.map((d) => (
                <span key={d.name} className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  {d.name} · {fmtHours(d.value)}
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Session history + tasks + habits + streaks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card
          title="Focus Session History"
          subtitle="Most recent recorded sessions"
          icon={<Clock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
          className="lg:col-span-6"
        >
          {recentSessions.length === 0 ? (
            <EmptyState message="Your session history starts with your first focus block." />
          ) : (
            <div className="space-y-2">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 p-2.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{sessionSubjectName(s)}</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {s.date} · {s.mode}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold tabular-nums">{fmtHours(s.actualMinutes)}</div>
                    <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      Focus {s.focusScore}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Task Completion"
          subtitle={`${taskStats.doneInRange} completed in ${rangeCfg.label.toLowerCase()}`}
          icon={<CheckCircle2 className="w-4 h-4" style={{ color: 'var(--bg-sage)' }} />}
          className="lg:col-span-3"
        >
          {state.tasks.length === 0 ? (
            <EmptyState message="Add tasks to track completion here." />
          ) : (
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold tabular-nums">{taskStats.pct}%</span>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{taskStats.done}/{taskStats.total} done</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <div className="h-full rounded-full" style={{ width: `${taskStats.pct}%`, backgroundColor: 'var(--accent-primary)' }} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Pending', val: taskStats.pending },
                  { label: 'Active', val: taskStats.inProgress },
                  { label: 'Overdue', val: taskStats.overdue },
                ].map((s) => (
                  <div key={s.label} className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="text-sm font-bold tabular-nums">{s.val}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card
          title="Habit Consistency"
          subtitle="Check-ins over the last 7 days"
          icon={<Sparkles className="w-4 h-4" style={{ color: 'var(--bg-lavender)' }} />}
          className="lg:col-span-3"
        >
          {state.habits.length === 0 ? (
            <EmptyState message="Create habits to build your consistency graph." />
          ) : (
            <div className="space-y-2.5">
              {habitStats.slice(0, 5).map((h) => (
                <div key={h.id} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="truncate font-medium">{h.title}</span>
                    <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>{h.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full" style={{ width: `${h.pct}%`, backgroundColor: 'var(--accent-primary)' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Study Streaks"
          subtitle="Consistency heatmap · last 28 days"
          icon={<Flame className="w-4 h-4" style={{ color: '#e88ca5' }} />}
          className="lg:col-span-3"
        >
          <div className="flex items-center gap-4">
            <div>
              <div className="text-3xl font-bold tabular-nums">{currentStreak}<span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>d</span></div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>current</div>
            </div>
            <div>
              <div className="text-3xl font-bold tabular-nums">{bestStreak}<span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>d</span></div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>best</div>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {heatmapDays.map((d) => {
              const opacity = d.mins === 0 ? 0.12 : d.mins < 30 ? 0.4 : d.mins < 90 ? 0.7 : 1;
              return (
                <div
                  key={d.iso}
                  title={`${d.iso}: ${fmtHours(d.mins)}`}
                  className="h-6 rounded-md"
                  style={{ backgroundColor: 'var(--accent-primary)', opacity }}
                />
              );
            })}
          </div>
          <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            {state.sessions.length === 0 ? 'No sessions yet — start your first streak today.' : 'Darker cells = more minutes studied.'}
          </p>
        </Card>
      </div>

      {/* Revision snapshot */}
      <Card
        title="Revision Queue"
        subtitle="Spaced-repetition topics awaiting review"
        icon={<Repeat className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />}
      >
        {state.topics.length === 0 ? (
          <EmptyState message="Topics you complete will schedule automatic revisions here." />
        ) : (
          <div className="flex items-center gap-6">
            <div className="text-3xl font-bold tabular-nums">{state.topics.filter((t) => t.status === 'needs_revision' || (t.nextRevisionDate && t.nextRevisionDate <= todayDate)).length}</div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              due for review out of {state.topics.length} syllabus topics · revision score {productivityBreakdown.revision}/100
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};
