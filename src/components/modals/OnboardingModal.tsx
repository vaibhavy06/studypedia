import React, { useState } from 'react';
import { ArrowRight, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useStudy } from '../../store/StudyContext';
import { AESTHETIC_IMAGES, PET_OPTIONS, THEMES } from '../../data/presets';
import { AestheticImage } from '../ui/AestheticImage';

const TOTAL_STEPS = 7;
const SEMESTERS = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
const POMODORO_OPTIONS = [15, 25, 30, 45, 50, 90];
const SUBJECT_COLORS = ['#F3B8C6', '#C5B4EF', '#A4CCA9', '#F5C49F', '#9EC5E8', '#E5B8D9'];
const SUBJECT_ICONS = ['📘', '📗', '📙', '📕', '📒', '🧮', '🔬', '💻', '📐', '🌍', '🎨', '⚖️', '🧪', '📊'];

export const OnboardingModal: React.FC = () => {
  const { state, updateSettings, addSubject, addTask, todayDate } = useStudy();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [semester, setSemester] = useState('Sem 1');
  const [dailyHours, setDailyHours] = useState(2);
  const [weeklyHours, setWeeklyHours] = useState(12);
  const [subjectNames, setSubjectNames] = useState<string[]>([]);
  const [newSubject, setNewSubject] = useState('');
  const [pomodoroMins, setPomodoroMins] = useState(state.settings.pomodoroWork);
  const [firstTask, setFirstTask] = useState('');

  if (state.settings.onboardingCompleted) return null;

  const addSubjectName = () => {
    const trimmed = newSubject.trim();
    if (!trimmed || subjectNames.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    setSubjectNames((prev) => [...prev, trimmed]);
    setNewSubject('');
  };

  const removeSubjectName = (nameToRemove: string) => {
    setSubjectNames((prev) => prev.filter((s) => s !== nameToRemove));
  };

  const finish = () => {
    updateSettings({
      name: name.trim() || 'Student',
      semester,
      dailyGoalHours: dailyHours,
      weeklyGoalHours: weeklyHours,
      pomodoroWork: pomodoroMins,
      onboardingCompleted: true,
    });

    subjectNames.forEach((subName, i) => {
      addSubject({
        name: subName,
        icon: SUBJECT_ICONS[i % SUBJECT_ICONS.length],
        color: SUBJECT_COLORS[i % SUBJECT_COLORS.length],
        coverImage: AESTHETIC_IMAGES[i % AESTHETIC_IMAGES.length].url,
        description: 'Course syllabus & study notes',
        semester,
        difficulty: 'medium',
        priority: 'medium',
      });
    });

    if (firstTask.trim()) {
      addTask({
        title: firstTask.trim(),
        description: 'First task from onboarding',
        category: 'Study',
        priority: 'high',
        deadline: todayDate,
        status: 'pending',
        estimatedMinutes: 30,
        actualMinutes: 0,
        tags: ['getting-started'],
        checklist: [],
        notes: '',
      });
    }
  };

  const inputStyle = {
    borderColor: 'var(--border-soft)',
    backgroundColor: 'var(--bg-app)',
  } as const;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className="w-full max-w-2xl bloom-card overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="relative h-36">
          <AestheticImage
            src={AESTHETIC_IMAGES[0].url}
            alt="Cozy study desk"
            fallbackGradient={AESTHETIC_IMAGES[0].fallbackGradient}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end justify-between p-5 text-white">
            <div>
              <div className="text-xs uppercase tracking-wider opacity-85">
                Step {step} of {TOTAL_STEPS}
              </div>
              <h2 className="font-serif-display text-2xl font-semibold">Welcome to Study Bloom 🌷</h2>
            </div>
            <button
              onClick={() => updateSettings({ onboardingCompleted: true })}
              className="text-xs px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-xs flex items-center gap-1 cursor-pointer"
            >
              Skip <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Small steps. Soft days. Big dreams. Let's build your cozy digital study room from scratch.
              </p>
              <label className="block text-xs font-semibold">What should we call you?</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name..."
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                style={inputStyle}
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold">Select your academic semester</label>
                <div className="grid grid-cols-4 gap-2">
                  {SEMESTERS.map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setSemester(sem)}
                      className="p-2 rounded-xl border text-xs font-medium cursor-pointer"
                      style={{
                        borderColor: semester === sem ? 'var(--accent-primary)' : 'var(--border-soft)',
                        backgroundColor: semester === sem ? 'var(--bg-soft)' : 'var(--bg-app)',
                      }}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold">Daily study target: {dailyHours} hours</label>
                <input
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full accent-pink-400"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold">Weekly study goal: {weeklyHours} hours / week</label>
                <input
                  type="range"
                  min={2}
                  max={60}
                  step={1}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-pink-400"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Add the subjects you're studying this semester. You can always add more later.
              </p>
              <div className="flex gap-2">
                <input
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSubjectName();
                    }
                  }}
                  placeholder="e.g. Data Structures, Mathematics..."
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={addSubjectName}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              {subjectNames.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {subjectNames.map((sub, i) => (
                    <span
                      key={sub}
                      className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-xs font-medium"
                      style={{ backgroundColor: 'var(--bg-elevated)' }}
                    >
                      <span>{SUBJECT_ICONS[i % SUBJECT_ICONS.length]}</span>
                      {sub}
                      <button
                        type="button"
                        onClick={() => removeSubjectName(sub)}
                        aria-label={`Remove ${sub}`}
                        className="p-0.5 rounded-full opacity-50 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {subjectNames.length === 0 && (
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  No subjects yet — that's okay, you can set them up from the Subjects page anytime.
                </p>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">Choose your aesthetic theme</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateSettings({ theme: t.id })}
                    className="flex items-center gap-2.5 p-2.5 rounded-2xl border text-left cursor-pointer"
                    style={{
                      borderColor: state.settings.theme === t.id ? 'var(--accent-primary)' : 'var(--border-soft)',
                      backgroundColor: state.settings.theme === t.id ? 'var(--bg-soft)' : 'var(--bg-app)',
                    }}
                  >
                    <span className="w-5 h-5 rounded-full shrink-0 border" style={{ backgroundColor: t.swatch }} />
                    <div>
                      <div className="text-xs font-semibold">{t.name}</div>
                      <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                        {t.desc}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">Set your Pomodoro focus duration</label>
              <div className="grid grid-cols-3 gap-2.5">
                {POMODORO_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setPomodoroMins(mins)}
                    className="p-3 rounded-2xl border text-center cursor-pointer"
                    style={{
                      borderColor: pomodoroMins === mins ? 'var(--accent-primary)' : 'var(--border-soft)',
                      backgroundColor: pomodoroMins === mins ? 'var(--bg-soft)' : 'var(--bg-app)',
                    }}
                  >
                    <div className="text-sm font-bold tabular-nums">{mins}m</div>
                    <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {mins <= 25 ? 'Classic sprint' : mins <= 50 ? 'Deep work' : 'Long immersion'}
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Breaks are set to 5m short / 15m long — adjustable anytime in Settings.
              </p>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">Pick your study companion</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PET_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateSettings({ petType: p.id, petName: p.name })}
                    className="p-3 rounded-2xl border text-left cursor-pointer"
                    style={{
                      borderColor: state.settings.petType === p.id ? 'var(--accent-primary)' : 'var(--border-soft)',
                      backgroundColor: state.settings.petType === p.id ? 'var(--bg-soft)' : 'var(--bg-app)',
                    }}
                  >
                    <div className="text-xl">{p.emoji}</div>
                    <div className="text-xs font-semibold mt-1">{p.name}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                      {p.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">Create your first task (optional)</label>
              <input
                value={firstTask}
                onChange={(e) => setFirstTask(e.target.value)}
                placeholder="e.g. Complete 1 Pomodoro on your first subject"
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                style={inputStyle}
              />
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Your dashboard will start completely fresh — 0 hours, 0 streak, 0 XP. Every bloom begins with a single petal.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-4 py-2 rounded-full text-xs font-medium disabled:opacity-40 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              Back
            </button>
            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Enter Dashboard <Sparkles className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
