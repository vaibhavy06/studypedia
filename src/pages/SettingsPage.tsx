import React, { useRef } from 'react';
import { Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import { PET_OPTIONS, THEMES } from '../data/presets';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, exportData, importData, resetAllData, pushToast } = useStudy();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-bloom-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported JSON backup 📦');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importData(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl pb-20 lg:pb-8">
      {/* Profile & Study Targets */}
      <div className="bloom-card p-6 space-y-4">
        <h3 className="font-serif-display text-lg font-semibold">Profile & Study Targets</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold">Display Name</label>
            <input
              value={state.settings.name}
              onChange={(e) => updateSettings({ name: e.target.value })}
              className="w-full mt-1 px-3.5 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Avatar Emoji</label>
            <input
              value={state.settings.avatar}
              onChange={(e) => updateSettings({ avatar: e.target.value })}
              className="w-full mt-1 px-3.5 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Daily Study Goal (hrs)</label>
            <input
              type="number"
              min={0.5}
              max={16}
              step={0.5}
              value={state.settings.dailyGoalHours}
              onChange={(e) => updateSettings({ dailyGoalHours: Number(e.target.value) })}
              className="w-full mt-1 px-3.5 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2">
          <div>
            <label className="text-xs font-semibold">Pomodoro (min)</label>
            <input
              type="number"
              min={5}
              max={90}
              value={state.settings.pomodoroWork}
              onChange={(e) => updateSettings({ pomodoroWork: Number(e.target.value) })}
              className="w-full mt-1 px-3 py-2 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Short Break (min)</label>
            <input
              type="number"
              min={1}
              max={30}
              value={state.settings.shortBreak}
              onChange={(e) => updateSettings({ shortBreak: Number(e.target.value) })}
              className="w-full mt-1 px-3 py-2 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Long Break (min)</label>
            <input
              type="number"
              min={5}
              max={60}
              value={state.settings.longBreak}
              onChange={(e) => updateSettings({ longBreak: Number(e.target.value) })}
              className="w-full mt-1 px-3 py-2 rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
          </div>
        </div>
      </div>

      {/* Themes */}
      <div className="bloom-card p-6 space-y-4">
        <h3 className="font-serif-display text-lg font-semibold">Aesthetic Theme</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => updateSettings({ theme: t.id })}
              className="flex items-center gap-3 p-3 rounded-2xl border text-left cursor-pointer"
              style={{
                borderColor: state.settings.theme === t.id ? 'var(--accent-primary)' : 'var(--border-soft)',
                backgroundColor: state.settings.theme === t.id ? 'var(--bg-soft)' : 'var(--bg-app)',
              }}
            >
              <span className="w-6 h-6 rounded-full shrink-0 border" style={{ backgroundColor: t.swatch }} />
              <div>
                <div className="text-xs font-semibold">{t.name}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{t.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Study Companion */}
      <div className="bloom-card p-6 space-y-4">
        <h3 className="font-serif-display text-lg font-semibold">Study Companion</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PET_OPTIONS.map((p) => (
            <button
              key={p.id}
              onClick={() => updateSettings({ petType: p.id, petName: p.name.split(' ')[0] })}
              className="p-3 rounded-2xl border text-left cursor-pointer"
              style={{
                borderColor: state.settings.petType === p.id ? 'var(--accent-primary)' : 'var(--border-soft)',
                backgroundColor: state.settings.petType === p.id ? 'var(--bg-soft)' : 'var(--bg-app)',
              }}
            >
              <div className="text-2xl">{p.emoji}</div>
              <div className="text-xs font-semibold mt-1">{p.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Data Backup, Restore & Onboarding */}
      <div className="bloom-card p-6 space-y-4">
        <h3 className="font-serif-display text-lg font-semibold">Data Backup & Accessibility</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            <Upload className="w-3.5 h-3.5" /> Import JSON Backup
          </button>
          <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />

          <button
            onClick={() => updateSettings({ onboardingCompleted: false })}
            className="px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-lavender)' }}
          >
            <Sparkles className="w-3.5 h-3.5" /> Re-open Onboarding
          </button>

          <button
            onClick={resetAllData}
            className="px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-peach)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset All Data
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs pt-2 cursor-pointer">
          <input
            type="checkbox"
            checked={state.settings.reducedMotion}
            onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
          />
          <span>Reduce animations & confetti</span>
        </label>
      </div>
    </div>
  );
};
