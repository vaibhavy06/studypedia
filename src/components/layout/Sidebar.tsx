import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BarChart3,
  BookOpen,
  Calendar as CalendarIcon,
  CheckSquare,
  Clock,
  Flame,
  Flower2,
  LayoutDashboard,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Repeat,
  Settings,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import type { PageId } from '../../types/study';
import { useStudy } from '../../store/StudyContext';
import { PET_OPTIONS } from '../../data/presets';

type NavIcon = React.ComponentType<{ className?: string; strokeWidth?: number | string }>;

export const NAV_ITEMS: Array<{ id: PageId; label: string; icon: NavIcon }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'Study Planner', icon: Clock },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'focus', label: 'Focus Room', icon: Flame },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { id: 'revision', label: 'Revision', icon: Repeat },
  { id: 'habits', label: 'Habits', icon: Sparkles },
  { id: 'notes', label: 'Notes', icon: NotebookPen },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'rewards', label: 'Rewards & Pet', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const MOBILE_NAV: Array<{ id: PageId; label: string; icon: NavIcon }> = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'planner', label: 'Plan', icon: Clock },
  { id: 'focus', label: 'Focus', icon: Flame },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'settings', label: 'More', icon: Settings },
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

  const [tooltip, setTooltip] = useState<{ label: string; x: number; y: number } | null>(null);

  const showTooltip = (e: React.SyntheticEvent<HTMLElement>, label: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({ label, x: rect.right + 10, y: rect.top + rect.height / 2 });
  };

  const toggleSidebar = () => updateSettings({ sidebarCollapsed: !collapsed });

  const renderNavItem = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const active = activePage === item.id;
    const showBadge = item.id === 'revision' && dueRevisions.length > 0;
    return (
      <button
        key={item.id}
        onClick={() => setActivePage(item.id)}
        aria-label={item.label}
        aria-current={active ? 'page' : undefined}
        title={collapsed ? undefined : item.label}
        className={`group relative w-full flex items-center rounded-2xl text-[13px] font-medium transition-all duration-200 cursor-pointer ${
          collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'
        }`}
        style={{
          backgroundColor: active ? 'var(--bg-soft)' : 'transparent',
          color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
        onMouseEnter={collapsed ? (e) => showTooltip(e, item.label) : undefined}
        onMouseLeave={collapsed ? () => setTooltip(null) : undefined}
        onFocus={collapsed ? (e) => showTooltip(e, item.label) : undefined}
        onBlur={collapsed ? () => setTooltip(null) : undefined}
      >
        {active && (
          <span
            aria-hidden
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
        )}
        <span className="flex items-center gap-3 min-w-0">
          <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={active ? 2.4 : 1.8} />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </span>
        {!collapsed && showBadge && (
          <span
            className="ml-auto text-[11px] px-2 py-0.5 rounded-full font-semibold tabular-nums"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#fff' }}
          >
            {dueRevisions.length}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`hidden lg:flex flex-col shrink-0 border-r h-screen sticky top-0 select-none overflow-hidden ${
          collapsed ? 'w-[84px]' : 'w-[260px]'
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-soft)',
          transition: 'width 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        {/* Header: logo + collapse toggle */}
        <div
          className={`flex items-center border-b ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}
          style={{ borderColor: 'var(--border-soft)', height: 64 }}
        >
          <button
            onClick={() => setActivePage('dashboard')}
            aria-label="Study Bloom — go to dashboard"
            className="flex items-center gap-2.5 min-w-0 group/logo cursor-pointer"
          >
            <span
              className="w-9 h-9 rounded-[14px] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/logo:scale-105"
              style={{ backgroundColor: 'var(--bg-soft)', color: 'var(--accent-primary)' }}
            >
              <Flower2 className="w-5 h-5" strokeWidth={1.8} />
            </span>
            {!collapsed && (
              <div className="text-left min-w-0">
                <div className="font-semibold text-[15px] leading-tight truncate">Study Bloom</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Cozy Productivity
                </div>
              </div>
            )}
          </button>
          {!collapsed && (
            <button
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              aria-expanded={!collapsed}
              className="ios-icon-btn !min-w-[40px] !min-h-[40px] !rounded-full shrink-0"
            >
              <PanelLeftClose className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {NAV_ITEMS.map(renderNavItem)}
        </nav>

        {/* Footer: timer + pet + expand control */}
        <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--border-soft)' }}>
          {timerRunning && (
            <button
              onClick={() => setActivePage('focus')}
              aria-label={`Focus timer running: ${mins} minutes ${secs} seconds`}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-semibold tabular-nums cursor-pointer"
              style={{ backgroundColor: 'var(--bg-sage)', color: 'var(--text-primary)' }}
            >
              <Timer className="w-3.5 h-3.5" />
              {!collapsed && (
                <span>
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setActivePage('rewards')}
            aria-label={`${state.settings.petName} — rewards and pet`}
            className={`w-full flex items-center rounded-2xl transition-colors duration-200 cursor-pointer ${
              collapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-3 py-2.5'
            }`}
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            <span className="text-xl leading-none">{pet.emoji}</span>
            {!collapsed && (
              <div className="text-left min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">{state.settings.petName}</div>
                <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {state.settings.petEnergy}% energy · {state.settings.xp} XP
                </div>
              </div>
            )}
          </button>
          {collapsed && (
            <button
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              aria-expanded={false}
              className="ios-icon-btn w-full !min-h-[44px]"
            >
              <PanelLeftOpen className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
          borderColor: 'var(--border-soft)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div className="flex items-stretch justify-around px-2 pt-1.5">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id || (item.id === 'settings' && activePage === 'rewards');
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[52px] rounded-2xl text-[10px] font-medium cursor-pointer transition-colors duration-200"
                style={{
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Collapsed-rail tooltip (portaled so it isn't clipped by the sidebar) */}
      {collapsed &&
        tooltip &&
        createPortal(
          <div
            role="tooltip"
            className="fixed z-[100] px-2.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap pointer-events-none"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translateY(-50%)',
              backgroundColor: 'var(--text-primary)',
              color: 'var(--bg-surface)',
              boxShadow: '0 6px 20px rgba(0,0,0,0.18)',
            }}
          >
            {tooltip.label}
          </div>,
          document.body
        )}
    </>
  );
};
