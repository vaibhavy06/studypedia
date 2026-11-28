import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  LayoutDashboard,
  NotebookPen,
  Repeat,
  Settings,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import type { PageId } from '../../types/study';
import { useStudy } from '../../store/StudyContext';
import { PET_OPTIONS } from '../../data/presets';

export const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'Study Planner', icon: Clock },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'focus', label: 'Focus Room', icon: Flame },
  { id: 'analytics', label: 'Study Analytics', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { id: 'notes', label: 'Notes & Journal', icon: NotebookPen },
  { id: 'revision', label: 'Revision Center', icon: Repeat },
  { id: 'habits', label: 'Habit Tracker', icon: Sparkles },
  { id: 'goals', label: 'Goals & Exams', icon: Target },
  { id: 'rewards', label: 'Rewards & Pet', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const {
    state,
    activePage,
    setActivePage,
    updateSettings,
    timerRunning,
    timerSeconds,
    dueRevisions,
  } = useStudy();

  const collapsed = state.settings.sidebarCollapsed;
  const pet = PET_OPTIONS.find((p) => p.id === state.settings.petType) ?? PET_OPTIONS[0];
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`hidden lg:flex flex-col shrink-0 border-r transition-all duration-300 h-screen sticky top-0 select-none ${
          collapsed ? 'w-[78px]' : 'w-[248px]'
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-soft)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 border-b" style={{ borderColor: 'var(--border-soft)' }}>
          <button
            onClick={() => setActivePage('dashboard')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <span className="w-9 h-9 rounded-2xl flex items-center justify-center text-lg shadow-sm transition-transform group-hover:scale-105" style={{ backgroundColor: 'var(--bg-soft)' }}>
              🌷
            </span>
            {!collapsed && (
              <div>
                <div className="font-serif-display font-semibold text-base leading-tight">Study Bloom</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Cozy Productivity
                </div>
              </div>
            )}
          </button>
          <button
            onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-xl hover:opacity-80 transition cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            const showBadge = item.id === 'revision' && dueRevisions.length > 0;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
                  collapsed ? 'justify-center' : 'justify-between'
                }`}
                style={{
                  backgroundColor: active ? 'var(--bg-soft)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </span>
                {!collapsed && showBadge && (
                  <span
                    className="text-[11px] px-2 py-0.5 rounded-full font-semibold tabular-nums"
                    style={{ backgroundColor: 'var(--accent-primary)', color: '#fff' }}
                  >
                    {dueRevisions.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Live Timer / Pet Pill */}
        <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--border-soft)' }}>
          {timerRunning && (
            <button
              onClick={() => setActivePage('focus')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold tabular-nums cursor-pointer animate-pulse"
              style={{ backgroundColor: 'var(--bg-sage)', color: 'var(--text-primary)' }}
            >
              <span>⏱️</span>
              {!collapsed && (
                <span>
                  Focus {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setActivePage('rewards')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl transition hover:opacity-90 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            <span className="text-xl">{pet.emoji}</span>
            {!collapsed && (
              <div className="text-left min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">{state.settings.petName}</div>
                <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  Energy {state.settings.petEnergy}% · {state.settings.xp} XP
                </div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t px-2 py-1.5 flex items-center justify-around backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-soft)',
        }}
      >
        {[
          { id: 'dashboard' as PageId, label: 'Home', icon: LayoutDashboard },
          { id: 'focus' as PageId, label: 'Focus', icon: Flame },
          { id: 'tasks' as PageId, label: 'Tasks', icon: CheckSquare },
          { id: 'planner' as PageId, label: 'Planner', icon: Clock },
          { id: 'subjects' as PageId, label: 'Subjects', icon: BookOpen },
        ].map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--bg-soft)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
