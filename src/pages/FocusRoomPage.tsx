import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import { AESTHETIC_IMAGES } from '../data/presets';
import { AestheticImage } from '../components/ui/AestheticImage';
import { AMBIENT_SOUNDS, soundEngine } from '../utils/soundEngine';
import type { SoundId } from '../utils/soundEngine';
import type { DistractionType } from '../types/study';

const DISTRACTION_TYPES: DistractionType[] = [
  'Social Media',
  'Phone',
  'Random Thoughts',
  'Hunger',
  'Noise',
  'Other',
];

export const FocusRoomPage: React.FC = () => {
  const {
    state,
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
    updateSettings,
    todayMinutes,
  } = useStudy();

  const [fullscreen, setFullscreen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(35);
  const [activeSounds, setActiveSounds] = useState<SoundId[]>(() => soundEngine.getActiveIds());
  const [volumes, setVolumes] = useState<Record<SoundId, number>>(() => {
    const rec = {} as Record<SoundId, number>;
    AMBIENT_SOUNDS.forEach((s) => {
      rec[s.id] = soundEngine.getVolume(s.id);
    });
    return rec;
  });

  const bgImage = AESTHETIC_IMAGES.find((i) => i.id === state.settings.focusBackgroundId) ?? AESTHETIC_IMAGES[2];
  const currentSubject = state.subjects.find((s) => s.id === timerSubjectId);

  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  const pct =
    timerMode === 'stopwatch'
      ? Math.min(100, (timerSeconds / 3600) * 100)
      : timerTargetSeconds > 0
      ? ((timerTargetSeconds - timerSeconds) / timerTargetSeconds) * 100
      : 0;

  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const toggleSound = (id: SoundId) => {
    soundEngine.toggle(id);
    setActiveSounds(soundEngine.getActiveIds());
  };

  const handleVolume = (id: SoundId, val: number) => {
    soundEngine.setVolume(id, val);
    setVolumes((prev) => ({ ...prev, [id]: val }));
  };

  const dailyTargetPct = Math.min(100, Math.round((todayMinutes / (state.settings.dailyGoalHours * 60)) * 100));

  return (
    <div className={fullscreen ? 'fixed inset-0 z-50 overflow-y-auto p-6 sm:p-10' : 'space-y-6 pb-20 lg:pb-8'}>
      {/* Cozy Background Hero Timer Card */}
      <div className="bloom-card overflow-hidden relative min-h-[460px] flex flex-col justify-between">
        <AestheticImage
          src={bgImage.url}
          alt={bgImage.title}
          fallbackGradient={bgImage.fallbackGradient}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" />

        {/* Top Bar inside Focus Room */}
        <div className="relative z-10 p-5 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'pomodoro', label: '25/5 Pomodoro' },
                { id: 'deep50', label: '50/10 Deep' },
                { id: 'deep90', label: '90m Flow' },
                { id: 'custom', label: 'Custom' },
                { id: 'stopwatch', label: 'Stopwatch' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => selectTimerMode(m.id, customMinutes)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer"
                style={{
                  backgroundColor: timerMode === m.id ? 'var(--accent-primary)' : 'rgba(255,255,255,0.16)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {timerMode === 'custom' && (
              <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs">
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={customMinutes}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setCustomMinutes(v);
                    selectTimerMode('custom', v);
                  }}
                  className="w-12 bg-transparent text-center outline-none font-semibold"
                />
                <span>min</span>
              </div>
            )}
            <button
              onClick={() => setFullscreen((f) => !f)}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              aria-label="Toggle full-screen focus mode"
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Center Progress Ring & Timer */}
        <div className="relative z-10 flex flex-col items-center justify-center py-6 px-4 text-white">
          <div className="flex items-center gap-2 mb-4">
            {(['work', 'shortBreak', 'longBreak'] as const).map((ph) => (
              <button
                key={ph}
                onClick={() => selectTimerPhase(ph)}
                className="px-3 py-1 rounded-full text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: timerPhase === ph ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)',
                }}
              >
                {ph === 'work' ? 'Focus' : ph === 'shortBreak' ? 'Short Break' : 'Long Break'}
              </button>
            ))}
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-64 h-64 -rotate-90" viewBox="0 0 260 260">
              <circle cx="130" cy="130" r={radius} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#F3B8C6"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <div className="text-xs uppercase tracking-widest opacity-85">
                {currentSubject ? `${currentSubject.icon} ${currentSubject.name}` : 'Cozy Study'}
              </div>
              <div className="text-5xl sm:text-6xl font-semibold tabular-nums mt-1">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </div>
              <div className="text-xs opacity-80 mt-1 truncate max-w-[180px]">
                {timerGoal || (timerPhase === 'work' ? 'Stay gentle & present' : 'Breathe & rest')}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={startPauseTimer}
              className="px-7 py-3 rounded-full font-semibold text-sm flex items-center gap-2 shadow-lg transition hover:scale-105 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#fff' }}
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {timerRunning ? 'Pause' : 'Start Focus'}
            </button>
            <button
              onClick={resetTimer}
              className="p-3 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={completeTimerEarly}
              className="px-4 py-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Finish & Log
            </button>
          </div>
        </div>

        {/* Bottom Background Switcher + Daily Target */}
        <div className="relative z-10 px-5 py-3 bg-black/25 flex flex-wrap items-center justify-between gap-3 text-white text-xs">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="opacity-80 shrink-0">Scene:</span>
            {AESTHETIC_IMAGES.map((img) => (
              <button
                key={img.id}
                onClick={() => updateSettings({ focusBackgroundId: img.id })}
                className="px-2.5 py-1 rounded-full shrink-0 cursor-pointer"
                style={{
                  backgroundColor: state.settings.focusBackgroundId === img.id ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
                }}
              >
                {img.title.split(' ')[0]}
              </button>
            ))}
          </div>
          <div className="tabular-nums opacity-90">
            Daily Target: {todayMinutes}m / {state.settings.dailyGoalHours * 60}m ({dailyTargetPct}%)
          </div>
        </div>
      </div>

      {/* Session Setup, Distraction Log & Ambient Sound Mixer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Session Setup & Distractions (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bloom-card p-5 space-y-3">
            <h3 className="font-serif-display text-base font-semibold">Session Setup & Notes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={timerSubjectId}
                onChange={(e) => setTimerSubjectId(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs outline-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                <option value="">General Study</option>
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name}
                  </option>
                ))}
              </select>

              <select
                value={timerTaskId}
                onChange={(e) => setTimerTaskId(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs outline-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                <option value="">No linked task</option>
                {state.tasks
                  .filter((t) => t.status !== 'completed')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
              </select>
            </div>

            <input
              value={timerGoal}
              onChange={(e) => setTimerGoal(e.target.value)}
              placeholder="Session goal (e.g. Finish 3 graph problems)"
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />

            <textarea
              rows={3}
              value={timerNotes}
              onChange={(e) => setTimerNotes(e.target.value)}
              placeholder="Jot down quick focus notes..."
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none resize-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>

          {/* Distraction Counter */}
          <div className="bloom-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-base font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Distraction Log
              </h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full tabular-nums" style={{ backgroundColor: 'var(--bg-soft)' }}>
                {timerDistractions.length} logged
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Notice what pulls your attention without judgment. Tap to log & refocus:
            </p>
            <div className="flex flex-wrap gap-2">
              {DISTRACTION_TYPES.map((d) => (
                <button
                  key={d}
                  onClick={() => logDistraction(d)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border hover:opacity-85 cursor-pointer"
                  style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  + {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ambient Sound Player & Mixer (7 cols) */}
        <div className="lg:col-span-7 bloom-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-semibold">Ambient Sound Mixer 🎧</h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Mix rain, fireplace, ocean, brown noise, or soft piano — generated locally with zero broken links.
              </p>
            </div>
            {activeSounds.length > 0 && (
              <button
                onClick={() => {
                  soundEngine.stopAll();
                  setActiveSounds([]);
                }}
                className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-soft)' }}
              >
                <VolumeX className="w-3.5 h-3.5" /> Mute All
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AMBIENT_SOUNDS.map((sound) => {
              const playing = activeSounds.includes(sound.id);
              return (
                <div
                  key={sound.id}
                  className="p-3.5 rounded-2xl border transition"
                  style={{
                    borderColor: playing ? 'var(--accent-primary)' : 'var(--border-soft)',
                    backgroundColor: playing ? 'var(--bg-soft)' : 'var(--bg-elevated)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => toggleSound(sound.id)}
                      className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      <span className="text-xl">{sound.emoji}</span>
                      <div>
                        <div className="text-xs font-semibold">{sound.label}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {sound.description}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => toggleSound(sound.id)}
                      className="p-1.5 rounded-full cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)' }}
                    >
                      {playing ? <Volume2 className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {playing && (
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volumes[sound.id] ?? 0.4}
                      onChange={(e) => handleVolume(sound.id, Number(e.target.value))}
                      className="w-full mt-2.5 accent-pink-400"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Session History */}
      <div className="bloom-card p-5 space-y-3">
        <h3 className="font-serif-display text-lg font-semibold">Recent Focus Sessions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {state.sessions.slice(0, 6).map((s) => {
            const sub = state.subjects.find((x) => x.id === s.subjectId);
            return (
              <div key={s.id} className="p-3.5 rounded-2xl space-y-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{sub ? `${sub.icon} ${sub.name}` : 'Cozy Study'}</span>
                  <span className="tabular-nums">{s.actualMinutes}m</span>
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {s.goal || s.notes || 'Focused session'} · Score {s.focusScore}%
                </div>
                <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  {s.date}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Session Completion Summary Modal */}
      {lastCompletedSession && (
        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={clearLastCompletedSession}
        >
          <div
            className="w-full max-w-md bloom-card p-6 text-center space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-4xl">🌷</div>
            <h3 className="font-serif-display text-xl font-semibold">Lovely Focus Session!</h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              You completed <span className="font-semibold">{lastCompletedSession.actualMinutes} minutes</span> with a
              focus score of <span className="font-semibold">{lastCompletedSession.focusScore}%</span>.
            </p>
            <div className="p-3 rounded-2xl text-xs" style={{ backgroundColor: 'var(--bg-soft)' }}>
              +{lastCompletedSession.actualMinutes * 2 + 15} XP added · {state.settings.petName} feels energized!
            </div>
            <button
              onClick={clearLastCompletedSession}
              className="w-full py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Continue Blooming
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
