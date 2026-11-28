import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import type {
  ConfidenceLevel,
  DailyReflection,
  DistractionEntry,
  DistractionType,
  Exam,
  FocusSession,
  Goal,
  Habit,
  MoodType,
  NoteItem,
  NotificationItem,
  PageId,
  PlannerBlock,
  StudyBloomState,
  StudyTask,
  Subject,
  Topic,
  UserSettings,
} from '../types/study';
import { ACHIEVEMENTS, createInitialState } from '../data/presets';
import { soundEngine } from '../utils/soundEngine';

const STORAGE_KEY = 'study_bloom_state_v3';
const LEGACY_STORAGE_KEYS = ['study_bloom_state_v1', 'study_bloom_state_v2'];

export type TimerPresetMode = 'pomodoro' | 'deep50' | 'deep90' | 'custom' | 'stopwatch';
export type TimerPhase = 'work' | 'shortBreak' | 'longBreak';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface StudyContextValue {
  state: StudyBloomState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickCaptureOpen: boolean;
  setQuickCaptureOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;

  // Global persistent timer
  timerMode: TimerPresetMode;
  timerPhase: TimerPhase;
  timerRunning: boolean;
  timerSeconds: number;
  timerTargetSeconds: number;
  timerSubjectId: string;
  timerTaskId: string;
  timerGoal: string;
  timerNotes: string;
  timerDistractions: DistractionEntry[];
  setTimerSubjectId: (id: string) => void;
  setTimerTaskId: (id: string) => void;
  setTimerGoal: (g: string) => void;
  setTimerNotes: (n: string) => void;
  selectTimerMode: (mode: TimerPresetMode, customMins?: number) => void;
  selectTimerPhase: (phase: TimerPhase) => void;
  startPauseTimer: () => void;
  resetTimer: () => void;
  completeTimerEarly: () => void;
  logDistraction: (type: DistractionType) => void;
  lastCompletedSession: FocusSession | null;
  clearLastCompletedSession: () => void;

  // Derived real-time metrics
  todayDate: string;
  todayMinutes: number;
  weeklyMinutes: number;
  currentStreak: number;
  bestStreak: number;
  level: number;
  levelProgress: number;
  productivityScore: number;
  productivityBreakdown: {
    focus: number;
    tasks: number;
    habits: number;
    syllabus: number;
    revision: number;
  };
  productivityFeedback: string;
  dueRevisions: Topic[];

  // Actions
  updateSettings: (patch: Partial<UserSettings>) => void;
  addSubject: (sub: Omit<Subject, 'id' | 'createdAt'>) => void;
  updateSubject: (id: string, patch: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addTopic: (topic: Omit<Topic, 'id' | 'order'>) => void;
  addTopicsBulk: (subjectId: string, unit: string, chapter: string, titles: string[]) => void;
  updateTopic: (id: string, patch: Partial<Topic>) => void;
  deleteTopic: (id: string) => void;
  reviewTopic: (id: string, confidence: ConfidenceLevel) => void;
  addTask: (task: Omit<StudyTask, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, patch: Partial<StudyTask>) => void;
  toggleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;
  addPlannerBlock: (block: Omit<PlannerBlock, 'id'>) => void;
  updatePlannerBlock: (id: string, patch: Partial<PlannerBlock>) => void;
  deletePlannerBlock: (id: string) => void;
  generateSmartPlan: (params: { date: string; availableHours: number; startHour: number; subjectIds: string[] }) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => void;
  toggleHabitLog: (habitId: string, date: string) => void;
  deleteHabit: (habitId: string) => void;
  addNote: (note: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, patch: Partial<NoteItem>) => void;
  deleteNote: (id: string) => void;
  saveReflection: (ref: Omit<DailyReflection, 'id'>) => void;
  addExam: (exam: Omit<Exam, 'id'>) => void;
  updateExam: (id: string, patch: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  claimDailyReward: () => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  exportData: () => string;
  importData: (json: string) => boolean;
  resetAllData: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const getToday = () => new Date().toISOString().slice(0, 10);

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StudyBloomState>(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudyBloomState;
        if (parsed && parsed.settings && Array.isArray(parsed.subjects)) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialState();
  });

  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Global Timer State
  const [timerMode, setTimerMode] = useState<TimerPresetMode>('pomodoro');
  const [timerPhase, setTimerPhase] = useState<TimerPhase>('work');
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerTargetSeconds, setTimerTargetSeconds] = useState(() => state.settings.pomodoroWork * 60);
  const [timerSeconds, setTimerSeconds] = useState(() => state.settings.pomodoroWork * 60);
  const [timerSubjectId, setTimerSubjectId] = useState(() => state.subjects[0]?.id ?? '');
  const [timerTaskId, setTimerTaskId] = useState('');
  const [timerGoal, setTimerGoal] = useState('');
  const [timerNotes, setTimerNotes] = useState('');
  const [timerDistractions, setTimerDistractions] = useState<DistractionEntry[]>([]);
  const [lastCompletedSession, setLastCompletedSession] = useState<FocusSession | null>(null);

  const pushToast = (title: string, description?: string) => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  // Global keyboard shortcuts (Ctrl/Cmd + K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Derived metrics
  const todayDate = getToday();

  const todayMinutes = useMemo(
    () => state.sessions.filter((s) => s.date === todayDate).reduce((sum, s) => sum + s.actualMinutes, 0),
    [state.sessions, todayDate]
  );

  const weeklyMinutes = useMemo(() => {
    const weekAgo = addDays(todayDate, -6);
    return state.sessions
      .filter((s) => s.date >= weekAgo && s.date <= todayDate)
      .reduce((sum, s) => sum + s.actualMinutes, 0);
  }, [state.sessions, todayDate]);

  const { currentStreak, bestStreak } = useMemo(() => {
    const activeDates = new Set(state.sessions.map((s) => s.date));
    let cur = 0;
    let checkDate = todayDate;
    if (!activeDates.has(checkDate)) {
      checkDate = addDays(todayDate, -1);
    }
    while (activeDates.has(checkDate)) {
      cur++;
      checkDate = addDays(checkDate, -1);
    }

    const sorted = Array.from(activeDates).sort();
    let best = 0;
    let run = 0;
    for (let i = 0; i < sorted.length; i++) {
      if (i === 0 || addDays(sorted[i - 1], 1) === sorted[i]) {
        run++;
      } else {
        run = 1;
      }
      if (run > best) best = run;
    }
    return { currentStreak: cur, bestStreak: Math.max(best, cur) };
  }, [state.sessions, todayDate]);

  const dueRevisions = useMemo(
    () =>
      state.topics.filter(
        (t) =>
          t.status === 'needs_revision' ||
          (t.nextRevisionDate && t.nextRevisionDate <= todayDate && t.status === 'completed')
      ),
    [state.topics, todayDate]
  );

  const productivityBreakdown = useMemo(() => {
    const goalMins = Math.max(30, state.settings.dailyGoalHours * 60);
    const focus = Math.min(100, Math.round((todayMinutes / goalMins) * 100));

    const tasksTotal = state.tasks.length;
    const tasksDone = state.tasks.filter((t) => t.status === 'completed').length;
    const tasks = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0;

    const habitsTotal = state.habits.length;
    let habits = 0;
    if (habitsTotal > 0) {
      const weekAgo = addDays(todayDate, -6);
      let loggedCount = 0;
      state.habits.forEach((h) => {
        loggedCount += Object.keys(h.logs).filter((d) => h.logs[d] && d >= weekAgo && d <= todayDate).length;
      });
      habits = Math.min(100, Math.round((loggedCount / (habitsTotal * 7)) * 100));
    }

    const topicsTotal = state.topics.length;
    const completedTopics = state.topics.filter((t) => t.status === 'completed').length;
    const syllabus = topicsTotal > 0 ? Math.round((completedTopics / topicsTotal) * 100) : 0;

    const revisionPool = state.topics.filter(
      (t) => t.revisionStage > 0 || t.status === 'needs_revision' || !!t.nextRevisionDate
    );
    const revisionDue = revisionPool.filter(
      (t) => t.status === 'needs_revision' || (t.nextRevisionDate && t.nextRevisionDate <= todayDate)
    ).length;
    const revision =
      revisionPool.length > 0 ? Math.max(0, Math.round(((revisionPool.length - revisionDue) / revisionPool.length) * 100)) : 0;

    return { focus, tasks, habits, syllabus, revision };
  }, [todayMinutes, state.settings.dailyGoalHours, state.tasks, state.habits, state.topics, todayDate]);

  const productivityScore = useMemo(() => {
    const b = productivityBreakdown;
    return Math.round(b.focus * 0.3 + b.tasks * 0.25 + b.habits * 0.2 + b.syllabus * 0.15 + b.revision * 0.1);
  }, [productivityBreakdown]);

  const productivityFeedback = useMemo(() => {
    const hasAnyActivity =
      state.sessions.length > 0 ||
      state.tasks.length > 0 ||
      state.habits.length > 0 ||
      state.topics.length > 0;
    if (!hasAnyActivity) {
      return 'Your productivity journey starts today 🌱';
    }
    if (dueRevisions.length >= 2) {
      return `You're doing great with focus sessions, and ${dueRevisions.length} topics are waiting in your Revision Queue. A gentle 20-minute review will lock them in.`;
    }
    if (productivityBreakdown.focus >= 80) {
      return 'Your focus rhythm is glowing today! Remember to hydrate and let your mind rest between deep blocks.';
    }
    if (productivityBreakdown.habits < 60 && state.habits.length > 0) {
      return 'Small daily habits compound quietly. Checking off one quick habit can build gentle momentum.';
    }
    return 'Small steps, soft days, big dreams. Pick one cozy 25-minute block to build momentum.';
  }, [dueRevisions.length, productivityBreakdown.focus, productivityBreakdown.habits, state.habits.length, state.sessions.length, state.tasks.length, state.topics.length]);

  const level = Math.floor(state.settings.xp / 250) + 1;
  const levelProgress = Math.round(((state.settings.xp % 250) / 250) * 100);

  // Achievement evaluator
  const evaluateAchievements = (nextState: StudyBloomState): StudyBloomState => {
    const unlocked = new Set(nextState.settings.unlockedAchievements);
    const newlyUnlocked: string[] = [];

    const totalMinutes = nextState.sessions.reduce((s, x) => s + x.actualMinutes, 0);
    const completedTasksCount = nextState.tasks.filter((t) => t.status === 'completed').length;
    const hasEarly = nextState.sessions.some((s) => new Date(s.completedAt).getHours() < 8);
    const hasLate = nextState.sessions.some((s) => new Date(s.completedAt).getHours() >= 22);
    const revCount = nextState.topics.reduce((s, t) => s + t.revisionStage, 0);

    const subjectCompleted = nextState.subjects.some((sub) => {
      const subTopics = nextState.topics.filter((t) => t.subjectId === sub.id);
      return subTopics.length > 0 && subTopics.every((t) => t.status === 'completed');
    });

    const checks: Array<[string, boolean]> = [
      ['first_focus', nextState.sessions.length >= 1],
      ['study_sprout', totalMinutes >= 300],
      ['deep_work', nextState.sessions.length >= 10],
      ['consistency_club', currentStreak >= 7],
      ['syllabus_slayer', subjectCompleted],
      ['revision_master', revCount >= 15],
      ['task_bloom', completedTasksCount >= 10],
      ['early_bird', hasEarly],
      ['night_owl', hasLate],
    ];

    let bonusXp = 0;
    const newNotifs: NotificationItem[] = [];
    for (const [id, met] of checks) {
      if (met && !unlocked.has(id)) {
        unlocked.add(id);
        newlyUnlocked.push(id);
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) {
          bonusXp += def.xp;
          newNotifs.push({
            id: uid('notif'),
            title: `Badge Unlocked: ${def.title} ${def.emoji}`,
            message: `${def.description} (+${def.xp} XP)`,
            type: 'achievement',
            read: false,
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    if (newlyUnlocked.length === 0) return nextState;
    newlyUnlocked.forEach((id) => {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) pushToast(`Unlocked: ${def.title} ${def.emoji}`, `+${def.xp} XP earned!`);
    });
    return {
      ...nextState,
      settings: {
        ...nextState.settings,
        xp: nextState.settings.xp + bonusXp,
        unlockedAchievements: Array.from(unlocked),
      },
      notifications: [...newNotifs, ...nextState.notifications].slice(0, 30),
    };
  };

  // Timer completion handler ref to avoid stale closures
  const finishSessionRef = useRef<(elapsedSeconds: number) => void>(() => {});
  finishSessionRef.current = (elapsedSeconds: number) => {
    setTimerRunning(false);
    soundEngine.playChime();

    if (timerPhase !== 'work') {
      pushToast('Break Complete ☕', 'Ready for your next gentle focus block.');
      selectTimerPhase('work');
      return;
    }

    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    const distractionPenalty = timerDistractions.length * 4;
    const focusScore = Math.max(55, Math.min(100, 100 - distractionPenalty));
    const session: FocusSession = {
      id: uid('ses'),
      subjectId: timerSubjectId || undefined,
      taskId: timerTaskId || undefined,
      mode: timerMode,
      plannedMinutes: timerMode === 'stopwatch' ? mins : Math.round(timerTargetSeconds / 60),
      actualMinutes: mins,
      completedAt: new Date().toISOString(),
      date: getToday(),
      notes: timerNotes.trim(),
      goal: timerGoal.trim(),
      distractions: timerDistractions,
      focusScore,
    };

    const earnedXp = mins * 2 + 15;
    setState((prev) => {
      const updatedTasks = timerTaskId
        ? prev.tasks.map((t) =>
            t.id === timerTaskId ? { ...t, actualMinutes: t.actualMinutes + mins } : t
          )
        : prev.tasks;

      const next: StudyBloomState = {
        ...prev,
        sessions: [session, ...prev.sessions],
        tasks: updatedTasks,
        settings: {
          ...prev.settings,
          xp: prev.settings.xp + earnedXp,
          petEnergy: Math.min(100, prev.settings.petEnergy + Math.min(20, Math.ceil(mins / 5))),
        },
      };
      return evaluateAchievements(next);
    });

    setLastCompletedSession(session);
    setTimerDistractions([]);
    setTimerNotes('');
    if (!state.settings.reducedMotion) {
      try {
        confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 }, colors: ['#F3B8C6', '#E9E2FA', '#DCEBDD', '#F5C49F'] });
      } catch {}
    }
    pushToast('Focus Session Recorded 🌷', `+${mins}m logged · +${earnedXp} XP`);
    if (timerMode === 'stopwatch') {
      setTimerSeconds(0);
    } else {
      setTimerSeconds(timerTargetSeconds);
    }
  };

  // Global ticking interval
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (timerMode === 'stopwatch') {
          return prev + 1;
        }
        if (prev <= 1) {
          window.setTimeout(() => finishSessionRef.current(timerTargetSeconds), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, timerMode, timerTargetSeconds]);

  const selectTimerMode = (mode: TimerPresetMode, customMins?: number) => {
    setTimerRunning(false);
    setTimerMode(mode);
    setTimerPhase('work');
    if (mode === 'stopwatch') {
      setTimerTargetSeconds(0);
      setTimerSeconds(0);
      return;
    }
    const mins =
      mode === 'pomodoro'
        ? state.settings.pomodoroWork
        : mode === 'deep50'
        ? 50
        : mode === 'deep90'
        ? 90
        : customMins ?? 35;
    setTimerTargetSeconds(mins * 60);
    setTimerSeconds(mins * 60);
  };

  const selectTimerPhase = (phase: TimerPhase) => {
    setTimerRunning(false);
    setTimerPhase(phase);
    const mins =
      phase === 'work'
        ? timerMode === 'deep50'
          ? 50
          : timerMode === 'deep90'
          ? 90
          : state.settings.pomodoroWork
        : phase === 'shortBreak'
        ? state.settings.shortBreak
        : state.settings.longBreak;
    setTimerTargetSeconds(mins * 60);
    setTimerSeconds(mins * 60);
  };

  const startPauseTimer = () => setTimerRunning((r) => !r);

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerDistractions([]);
    setTimerSeconds(timerMode === 'stopwatch' ? 0 : timerTargetSeconds);
  };

  const completeTimerEarly = () => {
    const elapsed = timerMode === 'stopwatch' ? timerSeconds : Math.max(60, timerTargetSeconds - timerSeconds);
    finishSessionRef.current(elapsed);
  };

  const logDistraction = (type: DistractionType) => {
    setTimerDistractions((prev) => [...prev, { id: uid('dis'), type, timestamp: new Date().toISOString() }]);
    pushToast(`Logged distraction: ${type}`, 'Gently return your attention to your study block.');
  };

  const clearLastCompletedSession = () => setLastCompletedSession(null);

  // CRUD Actions
  const updateSettings = (patch: Partial<UserSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const addSubject = (sub: Omit<Subject, 'id' | 'createdAt'>) => {
    const newSub: Subject = { ...sub, id: uid('sub'), createdAt: getToday() };
    setState((prev) => ({ ...prev, subjects: [...prev.subjects, newSub] }));
    pushToast(`Added subject: ${sub.name}`);
  };

  const updateSubject = (id: string, patch: Partial<Subject>) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteSubject = (id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      topics: prev.topics.filter((t) => t.subjectId !== id),
    }));
    pushToast('Subject removed');
  };

  const addTopic = (topic: Omit<Topic, 'id' | 'order'>) => {
    setState((prev) => {
      const order = prev.topics.filter((t) => t.subjectId === topic.subjectId).length + 1;
      return evaluateAchievements({
        ...prev,
        topics: [...prev.topics, { ...topic, id: uid('top'), order }],
      });
    });
  };

  const addTopicsBulk = (subjectId: string, unit: string, chapter: string, titles: string[]) => {
    const clean = titles.map((t) => t.trim()).filter(Boolean);
    if (clean.length === 0) return;
    setState((prev) => {
      let order = prev.topics.filter((t) => t.subjectId === subjectId).length + 1;
      const newTopics: Topic[] = clean.map((title) => ({
        id: uid('top'),
        subjectId,
        unit: unit || 'Unit 1',
        chapter: chapter || 'General',
        title,
        status: 'not_started',
        difficulty: 'medium',
        priority: 'medium',
        notes: '',
        estimatedMinutes: 45,
        actualMinutes: 0,
        revisionStage: 0,
        confidence: 'average',
        order: order++,
      }));
      return { ...prev, topics: [...prev.topics, ...newTopics] };
    });
    pushToast(`Added ${clean.length} topics`);
  };

  const updateTopic = (id: string, patch: Partial<Topic>) => {
    setState((prev) => {
      const nextTopics = prev.topics.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, ...patch };
        if (patch.status === 'completed' && !t.nextRevisionDate) {
          const interval = prev.settings.revisionIntervals[0] ?? 1;
          updated.lastStudiedDate = getToday();
          updated.nextRevisionDate = addDays(getToday(), interval);
        }
        return updated;
      });
      return evaluateAchievements({ ...prev, topics: nextTopics });
    });
  };

  const deleteTopic = (id: string) => {
    setState((prev) => ({ ...prev, topics: prev.topics.filter((t) => t.id !== id) }));
  };

  const reviewTopic = (id: string, confidence: ConfidenceLevel) => {
    setState((prev) => {
      const intervals = prev.settings.revisionIntervals;
      const nextTopics = prev.topics.map((t) => {
        if (t.id !== id) return t;
        const stageDelta = confidence === 'very_weak' || confidence === 'weak' ? 0 : 1;
        const nextStage = Math.min(intervals.length - 1, t.revisionStage + stageDelta);
        const days = confidence === 'very_weak' ? 1 : intervals[nextStage] ?? 7;
        return {
          ...t,
          status: confidence === 'very_weak' ? ('needs_revision' as const) : ('completed' as const),
          confidence,
          revisionStage: t.revisionStage + 1,
          lastStudiedDate: getToday(),
          nextRevisionDate: addDays(getToday(), days),
        };
      });
      return evaluateAchievements({
        ...prev,
        topics: nextTopics,
        settings: { ...prev.settings, xp: prev.settings.xp + 25 },
      });
    });
    pushToast('Revision completed 📖', '+25 XP · Next review scheduled automatically');
  };

  const addTask = (task: Omit<StudyTask, 'id' | 'createdAt'>) => {
    const newTask: StudyTask = { ...task, id: uid('tsk'), createdAt: getToday() };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    pushToast('Task added');
  };

  const updateTask = (id: string, patch: Partial<StudyTask>) => {
    setState((prev) =>
      evaluateAchievements({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })
    );
  };

  const toggleTaskStatus = (id: string) => {
    setState((prev) => {
      let gainedXp = 0;
      const nextTasks = prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const isDone = t.status === 'completed';
        if (!isDone) gainedXp = 20;
        return {
          ...t,
          status: isDone ? ('pending' as const) : ('completed' as const),
          completedAt: isDone ? undefined : getToday(),
        };
      });
      if (gainedXp > 0) pushToast('Task completed ✨', '+20 XP');
      return evaluateAchievements({
        ...prev,
        tasks: nextTasks,
        settings: { ...prev.settings, xp: prev.settings.xp + gainedXp },
      });
    });
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  };

  const addPlannerBlock = (block: Omit<PlannerBlock, 'id'>) => {
    setState((prev) => ({ ...prev, plannerBlocks: [...prev.plannerBlocks, { ...block, id: uid('blk') }] }));
    pushToast('Added to study planner');
  };

  const updatePlannerBlock = (id: string, patch: Partial<PlannerBlock>) => {
    setState((prev) => ({
      ...prev,
      plannerBlocks: prev.plannerBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const deletePlannerBlock = (id: string) => {
    setState((prev) => ({ ...prev, plannerBlocks: prev.plannerBlocks.filter((b) => b.id !== id) }));
  };

  const generateSmartPlan = ({
    date,
    availableHours,
    startHour,
    subjectIds,
  }: {
    date: string;
    availableHours: number;
    startHour: number;
    subjectIds: string[];
  }) => {
    const selected = state.subjects.filter((s) => subjectIds.includes(s.id));
    if (selected.length === 0) return;

    // Sort by exam proximity + priority + incomplete topics
    const prioritized = [...selected].sort((a, b) => {
      const score = (s: Subject) => {
        const prio = s.priority === 'high' ? 30 : s.priority === 'medium' ? 15 : 5;
        const diff = s.difficulty === 'hard' ? 15 : s.difficulty === 'medium' ? 8 : 2;
        const daysToExam = s.examDate ? Math.max(1, Math.ceil((new Date(s.examDate).getTime() - Date.now()) / 86400000)) : 60;
        return prio + diff + Math.max(0, 30 - daysToExam);
      };
      return score(b) - score(a);
    });

    const totalMins = Math.round(availableHours * 60);
    const newBlocks: PlannerBlock[] = [];
    let cursorHour = startHour;
    let remaining = totalMins;
    let idx = 0;

    while (remaining >= 30 && idx < 12) {
      const sub = prioritized[idx % prioritized.length];
      const studyMins = Math.min(50, remaining);
      newBlocks.push({
        id: uid('blk'),
        date,
        startHour: cursorHour,
        durationMinutes: studyMins,
        subjectId: sub.id,
        title: `${sub.name} Focus Block`,
        type: 'study',
        priority: sub.priority,
        completed: false,
      });
      cursorHour += studyMins / 60;
      remaining -= studyMins;

      if (remaining >= 15) {
        newBlocks.push({
          id: uid('blk'),
          date,
          startHour: cursorHour,
          durationMinutes: 10,
          title: 'Gentle Stretch & Tea Break',
          type: 'break',
          priority: 'low',
          completed: false,
        });
        cursorHour += 10 / 60;
        remaining -= 10;
      }
      idx++;
    }

    setState((prev) => ({
      ...prev,
      plannerBlocks: [...prev.plannerBlocks.filter((b) => b.date !== date), ...newBlocks],
    }));
    pushToast('Smart Study Plan Generated ✨', `${newBlocks.filter((b) => b.type === 'study').length} blocks scheduled for ${date}`);
  };

  const addHabit = (habit: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      habits: [...prev.habits, { ...habit, id: uid('hab'), logs: {}, createdAt: getToday() }],
    }));
    pushToast('Habit created 🌱');
  };

  const toggleHabitLog = (habitId: string, date: string) => {
    setState((prev) => {
      let gained = 0;
      const nextHabits = prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const curr = !!h.logs[date];
        if (!curr) gained = 10;
        return { ...h, logs: { ...h.logs, [date]: !curr } };
      });
      return {
        ...prev,
        habits: nextHabits,
        settings: { ...prev.settings, xp: prev.settings.xp + gained },
      };
    });
  };

  const deleteHabit = (habitId: string) => {
    setState((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== habitId) }));
  };

  const addNote = (note: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = getToday();
    setState((prev) => ({
      ...prev,
      notes: [{ ...note, id: uid('not'), createdAt: now, updatedAt: now }, ...prev.notes],
    }));
    pushToast('Note saved 📝');
  };

  const updateNote = (id: string, patch: Partial<NoteItem>) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: getToday() } : n)),
    }));
  };

  const deleteNote = (id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  };

  const saveReflection = (ref: Omit<DailyReflection, 'id'>) => {
    setState((prev) => {
      const existing = prev.reflections.find((r) => r.date === ref.date);
      const nextRefs = existing
        ? prev.reflections.map((r) => (r.date === ref.date ? { ...r, ...ref } : r))
        : [{ ...ref, id: uid('ref') }, ...prev.reflections];
      return {
        ...prev,
        reflections: nextRefs,
        settings: { ...prev.settings, moodToday: ref.mood as MoodType },
      };
    });
    pushToast('Daily reflection saved ☁️');
  };

  const addExam = (exam: Omit<Exam, 'id'>) => {
    setState((prev) => ({ ...prev, exams: [...prev.exams, { ...exam, id: uid('exm') }] }));
    pushToast('Exam added to countdown');
  };

  const updateExam = (id: string, patch: Partial<Exam>) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const deleteExam = (id: string) => {
    setState((prev) => ({ ...prev, exams: prev.exams.filter((e) => e.id !== id) }));
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    setState((prev) => ({ ...prev, goals: [...prev.goals, { ...goal, id: uid('gol') }] }));
    pushToast('Goal created 🎯');
  };

  const updateGoal = (id: string, patch: Partial<Goal>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  };

  const deleteGoal = (id: string) => {
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
  };

  const claimDailyReward = () => {
    if (state.settings.dailyRewardClaimedDate === todayDate) return;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        xp: prev.settings.xp + 50,
        petEnergy: Math.min(100, prev.settings.petEnergy + 15),
        dailyRewardClaimedDate: todayDate,
      },
    }));
    pushToast('Daily Bloom Gift Claimed 🌷', '+50 XP & +15 Pet Energy!');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const clearNotifications = () => {
    setState((prev) => ({ ...prev, notifications: [] }));
  };

  const exportData = () => JSON.stringify(state, null, 2);

  const importData = (json: string) => {
    try {
      const parsed = JSON.parse(json) as StudyBloomState;
      if (parsed && parsed.settings && Array.isArray(parsed.subjects)) {
        setState(parsed);
        pushToast('Backup restored successfully ✨');
        return true;
      }
    } catch {
      // invalid JSON
    }
    pushToast('Invalid backup file', 'Please select a valid Study Bloom JSON export.');
    return false;
  };

  const resetAllData = () => {
    const fresh = createInitialState();
    setState(fresh);
    setTimerRunning(false);
    setTimerPhase('work');
    setTimerMode('pomodoro');
    setTimerTargetSeconds(fresh.settings.pomodoroWork * 60);
    setTimerSeconds(fresh.settings.pomodoroWork * 60);
    setTimerSubjectId('');
    setTimerTaskId('');
    setTimerGoal('');
    setTimerNotes('');
    setTimerDistractions([]);
    setLastCompletedSession(null);
    pushToast('Workspace reset 🌱', 'All previous data cleared. Let’s start fresh.');
  };

  return (
    <StudyContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        searchOpen,
        setSearchOpen,
        quickCaptureOpen,
        setQuickCaptureOpen,
        toasts,
        pushToast,
        dismissToast,
        timerMode,
        timerPhase,
        timerRunning,
        timerSeconds,
        timerTargetSeconds,
        timerSubjectId,
        timerTaskId,
        timerGoal,
        timerNotes,
        timerDistractions,
        setTimerSubjectId,
        setTimerTaskId,
        setTimerGoal,
        setTimerNotes,
        selectTimerMode,
        selectTimerPhase,
        startPauseTimer,
        resetTimer,
        completeTimerEarly,
        logDistraction,
        lastCompletedSession,
        clearLastCompletedSession,
        todayDate,
        todayMinutes,
        weeklyMinutes,
        currentStreak,
        bestStreak,
        level,
        levelProgress,
        productivityScore,
        productivityBreakdown,
        productivityFeedback,
        dueRevisions,
        updateSettings,
        addSubject,
        updateSubject,
        deleteSubject,
        addTopic,
        addTopicsBulk,
        updateTopic,
        deleteTopic,
        reviewTopic,
        addTask,
        updateTask,
        toggleTaskStatus,
        deleteTask,
        addPlannerBlock,
        updatePlannerBlock,
        deletePlannerBlock,
        generateSmartPlan,
        addHabit,
        toggleHabitLog,
        deleteHabit,
        addNote,
        updateNote,
        deleteNote,
        saveReflection,
        addExam,
        updateExam,
        deleteExam,
        addGoal,
        updateGoal,
        deleteGoal,
        claimDailyReward,
        markNotificationRead,
        clearNotifications,
        exportData,
        importData,
        resetAllData,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
