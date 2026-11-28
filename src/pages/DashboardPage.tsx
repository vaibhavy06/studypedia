import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  Clock,
  Flame,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStudy } from '../store/StudyContext';
import { AESTHETIC_IMAGES, MOTIVATIONAL_QUOTES } from '../data/presets';
import { AestheticImage } from '../components/ui/AestheticImage';
import type { MoodType } from '../types/study';

const MOODS: Array<{ id: MoodType; emoji: string; label: string }> = [
  { id: 'calm', emoji: '☁️', label: 'Calm' },
  { id: 'focused', emoji: '🎧', label: 'Focused' },
  { id: 'happy', emoji: '🌷', label: 'Happy' },
  { id: 'inspired', emoji: '✨', label: 'Inspired' },
  { id: 'tired', emoji: '🍵', label: 'Tired' },
  { id: 'overwhelmed', emoji: '🌧️', label: 'Gentle Day' },
];

export const DashboardPage: React.FC = () => {
  const {
    state,
    todayDate,
    todayMinutes,
    weeklyMinutes,
    currentStreak,
    bestStreak,
    productivityScore,
    productivityFeedback,
    timerSeconds,
    timerTargetSeconds,
    timerRunning,
    timerPhase,
    startPauseTimer,
    resetTimer,
    selectTimerPhase,
    toggleTaskStatus,
    addTask,
    deleteTask,
    updateSettings,
    setActivePage,
    setQuickCaptureOpen,
  } = useStudy();

  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % MOTIVATIONAL_QUOTES.length);

  const cover = AESTHETIC_IMAGES.find((img) => img.id === state.settings.coverImageId) ?? AESTHETIC_IMAGES[0];

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const formattedDate = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  const plannedMinutes = state.settings.dailyGoalHours * 60;
  const dailyCompletionPct = Math.min(100, Math.round((todayMinutes / Math.max(1, plannedMinutes)) * 100));

  const todayTasks = useMemo(
    () => state.tasks.filter((t) => t.deadline === todayDate || t.status !== 'completed').slice(0, 6),
    [state.tasks, todayDate]
  );
  const completedTasksToday = state.tasks.filter((t) => t.status === 'completed').length;

  const todayBlocks = useMemo(
    () => state.plannerBlocks.filter((b) => b.date === todayDate).sort((a, b) => a.startHour - b.startHour),
    [state.plannerBlocks, todayDate]
  );

  // Weekly chart data derived from actual sessions
  const weeklyChartData = useMemo(() => {
    const days: Array<{ day: string; hours: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const mins = state.sessions.filter((s) => s.date === iso).reduce((sum, s) => sum + s.actualMinutes, 0);
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: Number((mins / 60).toFixed(2)),
      });
    }
    return days;
  }, [state.sessions]);

  const upcomingExams = useMemo(
    () =>
      [...state.exams]
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 3),
    [state.exams]
  );

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle.trim(),
      description: '',
      subjectId: state.subjects[0]?.id,
      category: 'Study',
      priority: 'medium',
      deadline: todayDate,
      status: 'pending',
      estimatedMinutes: 30,
      actualMinutes: 0,
      tags: [],
      checklist: [],
      notes: '',
    });
    setNewTaskTitle('');
  };

  const timerMins = Math.floor(timerSeconds / 60);
  const timerSecs = timerSeconds % 60;
  const ringCircumference = 2 * Math.PI * 42;
  const ringOffset = ringCircumference - (dailyCompletionPct / 100) * ringCircumference;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Hero Banner with Greeting & Cozy Cover */}
      <section className="bloom-card overflow-hidden relative">
        <div className="relative h-56 sm:h-64">
          <AestheticImage
            src={cover.url}
            alt={cover.title}
            fallbackGradient={cover.fallbackGradient}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />

          <button
            onClick={() => setCoverPickerOpen((v) => !v)}
            className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-medium bg-white/85 text-neutral-800 hover:bg-white flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" /> Change Cover
          </button>

          <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div>
              <div className="text-xs uppercase tracking-wider opacity-90">{formattedDate}</div>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold mt-1">
                {greeting}, {state.settings.name || 'there'} {state.settings.avatar}
              </h1>
              <p className="text-xs sm:text-sm opacity-90 mt-1">
                A little progress every day adds up. Small steps, soft days, big dreams.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 rounded-2xl bg-white/15 backdrop-blur-md text-xs">
                <div className="opacity-80">Today's Goal</div>
                <div className="font-semibold text-sm tabular-nums">
                  {(todayMinutes / 60).toFixed(1)} / {state.settings.dailyGoalHours} hrs
                </div>
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-white/15 backdrop-blur-md text-xs">
                <div className="opacity-80">Streak</div>
                <div className="font-semibold text-sm tabular-nums">🔥 {currentStreak} days</div>
              </div>
            </div>
          </div>
        </div>

        {coverPickerOpen && (
          <div className="p-4 border-t grid grid-cols-2 sm:grid-cols-6 gap-2.5" style={{ borderColor: 'var(--border-soft)' }}>
            {AESTHETIC_IMAGES.map((img) => (
              <button
                key={img.id}
                onClick={() => {
                  updateSettings({ coverImageId: img.id });
                  setCoverPickerOpen(false);
                }}
                className="group relative h-16 rounded-xl overflow-hidden border-2 cursor-pointer"
                style={{
                  borderColor: state.settings.coverImageId === img.id ? 'var(--accent-primary)' : 'transparent',
                }}
              >
                <AestheticImage src={img.url} alt={img.title} fallbackGradient={img.fallbackGradient} className="w-full h-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 text-[10px] text-white bg-black/45 px-1.5 py-0.5 truncate">
                  {img.title}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Fresh workspace welcome state */}
      {state.subjects.length === 0 && state.tasks.length === 0 && state.sessions.length === 0 && (
        <section className="bloom-card p-6 sm:p-8 text-center space-y-3">
          <div className="text-4xl">🌱</div>
          <h3 className="font-serif-display text-xl font-semibold">Your next chapter starts here 🌱</h3>
          <p className="text-xs sm:text-sm max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Nothing on your desk yet. Let's build your study space — add your first subject and plan a gentle focus block.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => setActivePage('subjects')}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Add your first subject
            </button>
            <button
              onClick={() => updateSettings({ onboardingCompleted: false })}
              className="px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              Re-run setup
            </button>
          </div>
        </section>
      )}

      {/* Quick Stats Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Today's Focus",
            value: `${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m`,
            sub: `${dailyCompletionPct}% of daily goal`,
            bg: 'var(--bg-soft)',
          },
          {
            label: 'Weekly Study',
            value: `${(weeklyMinutes / 60).toFixed(1)} hrs`,
            sub: `Target ${state.settings.weeklyGoalHours}h / week`,
            bg: 'var(--bg-lavender)',
          },
          {
            label: 'Study Streak',
            value: `${currentStreak} days`,
            sub: `Best: ${bestStreak} days`,
            bg: 'var(--bg-peach)',
          },
          {
            label: 'Productivity Score',
            value: `${productivityScore}/100`,
            sub: `${completedTasksToday} tasks done`,
            bg: 'var(--bg-sage)',
          },
        ].map((stat) => (
          <div key={stat.label} className="bloom-card p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {stat.label}
              </div>
              <div className="text-xl sm:text-2xl font-semibold mt-1 tabular-nums">{stat.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {stat.sub}
              </div>
            </div>
            <span className="w-10 h-10 rounded-2xl shrink-0" style={{ backgroundColor: stat.bg }} />
          </div>
        ))}
      </section>

      {/* Main 3-Column Bento Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left & Center (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Daily Progress Ring + Focus Timer Widget */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Daily Progress Card */}
            <div className="bloom-card p-5 flex items-center gap-5">
              <div className="relative w-24 h-24 shrink-0">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bg-elevated)" strokeWidth="10" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums">
                  {dailyCompletionPct}%
                </div>
              </div>
              <div className="min-w-0">
                <h3 className="font-serif-display text-base font-semibold">Daily Progress</h3>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Planned: <span className="font-semibold tabular-nums">{state.settings.dailyGoalHours}h</span> · Actual:{' '}
                  <span className="font-semibold tabular-nums">{(todayMinutes / 60).toFixed(1)}h</span>
                </p>
                <p className="text-[11px] mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {productivityFeedback}
                </p>
              </div>
            </div>

            {/* Focus Timer Widget */}
            <div className="bloom-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-serif-display text-base font-semibold flex items-center gap-1.5">
                  <Flame className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} /> Focus Timer
                </span>
                <div className="flex gap-1 text-[11px]">
                  {(['work', 'shortBreak', 'longBreak'] as const).map((ph) => (
                    <button
                      key={ph}
                      onClick={() => selectTimerPhase(ph)}
                      className="px-2 py-0.5 rounded-full cursor-pointer"
                      style={{
                        backgroundColor: timerPhase === ph ? 'var(--bg-soft)' : 'var(--bg-elevated)',
                      }}
                    >
                      {ph === 'work' ? 'Focus' : ph === 'shortBreak' ? 'Short' : 'Long'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="my-3 flex items-center justify-between">
                <div className="text-3xl font-semibold tabular-nums tracking-tight">
                  {String(timerMins).padStart(2, '0')}:{String(timerSecs).padStart(2, '0')}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={startPauseTimer}
                    className="p-2.5 rounded-full text-white shadow-sm cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                    aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={resetTimer}
                    className="p-2.5 rounded-full cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-elevated)' }}
                    aria-label="Reset timer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                <span>Target: {Math.round(timerTargetSeconds / 60)}m</span>
                <button onClick={() => setActivePage('focus')} className="hover:underline font-medium cursor-pointer" style={{ color: 'var(--accent-primary)' }}>
                  Open Focus Room →
                </button>
              </div>
            </div>
          </div>

          {/* Today's To-Do List */}
          <div className="bloom-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-lg font-semibold">Today's To-Do List</h3>
              <button
                onClick={() => setActivePage('tasks')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                View all tasks →
              </button>
            </div>

            <form onSubmit={handleQuickAddTask} className="flex gap-2">
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a gentle task for today..."
                className="flex-1 px-3.5 py-2 rounded-xl border text-sm outline-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="space-y-2">
              {todayTasks.length === 0 ? (
                <div className="text-xs py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
                  No tasks pending for today. Enjoy the calm! 🌷
                </div>
              ) : (
                todayTasks.map((task) => {
                  const subject = state.subjects.find((s) => s.id === task.subjectId);
                  const done = task.status === 'completed';
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl transition"
                      style={{ backgroundColor: 'var(--bg-elevated)' }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={() => toggleTaskStatus(task.id)}
                          aria-label={`Toggle ${task.title}`}
                          className="w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition cursor-pointer"
                          style={{
                            borderColor: done ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            backgroundColor: done ? 'var(--accent-primary)' : 'transparent',
                            color: '#fff',
                          }}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <div className={`text-sm font-medium truncate ${done ? 'line-through opacity-60' : ''}`}>
                            {task.title}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {subject && (
                              <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-surface)' }}>
                                {subject.icon} {subject.name}
                              </span>
                            )}
                            <span className="capitalize">{task.priority} priority</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="p-1.5 rounded-lg opacity-50 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Weekly Study Graph */}
          <div className="bloom-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-display text-lg font-semibold">Weekly Study Hours</h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Derived from your recorded focus sessions
                </p>
              </div>
              <button
                onClick={() => setActivePage('analytics')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                Full analytics →
              </button>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData}>
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: 'none',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="hours" fill="var(--accent-primary)" radius={[10, 10, 10, 10]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Today's Study Schedule */}
          <div className="bloom-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-base font-semibold flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Today's Schedule
              </h3>
              <button
                onClick={() => setActivePage('planner')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                Planner →
              </button>
            </div>
            <div className="space-y-2">
              {todayBlocks.length === 0 ? (
                <p className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                  No blocks planned yet. Try the Smart Study Planner!
                </p>
              ) : (
                todayBlocks.map((b) => {
                  const hrs = Math.floor(b.startHour);
                  const mins = Math.round((b.startHour - hrs) * 60);
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between p-2.5 rounded-xl text-xs"
                      style={{ backgroundColor: b.type === 'break' ? 'var(--bg-sage)' : 'var(--bg-elevated)' }}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{b.title}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>
                          {String(hrs).padStart(2, '0')}:{String(mins).padStart(2, '0')} · {b.durationMinutes}m
                        </div>
                      </div>
                      {b.completed && <span>✓</span>}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Study Mood Logger */}
          <div className="bloom-card p-5 space-y-3">
            <h3 className="font-serif-display text-base font-semibold">Study Mood</h3>
            <div className="grid grid-cols-3 gap-2">
              {MOODS.map((m) => {
                const active = state.settings.moodToday === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => updateSettings({ moodToday: m.id })}
                    className="p-2 rounded-2xl border text-center transition cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-soft)',
                      backgroundColor: active ? 'var(--bg-soft)' : 'var(--bg-app)',
                    }}
                  >
                    <div className="text-lg">{m.emoji}</div>
                    <div className="text-[11px] font-medium mt-0.5">{m.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming Deadlines & Exams */}
          <div className="bloom-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-base font-semibold flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4" /> Upcoming Exams
              </h3>
              <button
                onClick={() => setActivePage('goals')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                Manage →
              </button>
            </div>
            <div className="space-y-2">
              {upcomingExams.length === 0 && (
                <p className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                  No exams on the horizon yet. Add one from Goals & Exams when you're ready.
                </p>
              )}
              {upcomingExams.map((exam) => {
                const daysLeft = Math.max(
                  0,
                  Math.ceil((new Date(exam.date).getTime() - new Date(todayDate).getTime()) / 86400000)
                );
                const sub = state.subjects.find((s) => s.id === exam.subjectId);
                return (
                  <div
                    key={exam.id}
                    className="flex items-center justify-between p-3 rounded-2xl"
                    style={{ backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{exam.name}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {sub?.icon} {exam.date}
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full tabular-nums" style={{ backgroundColor: 'var(--bg-soft)' }}>
                      {daysLeft}d
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Quote + Quick Capture */}
          <div className="bloom-card p-5 space-y-3" style={{ backgroundColor: 'var(--bg-soft)' }}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Daily Note
              </span>
              <button
                onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
                className="text-[11px] hover:underline cursor-pointer"
              >
                New quote
              </button>
            </div>
            <p className="font-serif-display italic text-sm leading-relaxed">
              "{MOTIVATIONAL_QUOTES[quoteIdx].text}"
            </p>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              — {MOTIVATIONAL_QUOTES[quoteIdx].author}
            </div>
            <button
              onClick={() => setQuickCaptureOpen(true)}
              className="w-full py-2 rounded-xl text-xs font-semibold bg-white/80 hover:bg-white transition cursor-pointer"
              style={{ color: '#353535' }}
            >
              + Quick Capture Idea or Note
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
