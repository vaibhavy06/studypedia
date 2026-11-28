import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { StudyProvider, useStudy } from './store/StudyContext';
import { Sidebar } from './components/layout/Sidebar';
import { FeatureNav } from './components/layout/FeatureNav';
import { TopBar } from './components/layout/TopBar';
import { GlobalSearchModal } from './components/modals/GlobalSearchModal';
import { QuickCaptureModal } from './components/modals/QuickCaptureModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { DashboardPage } from './pages/DashboardPage';
import { FocusRoomPage } from './pages/FocusRoomPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { TasksPage } from './pages/TasksPage';
import { PlannerPage } from './pages/PlannerPage';
import { HabitsPage } from './pages/HabitsPage';
import { RevisionPage } from './pages/RevisionPage';
import { NotesPage } from './pages/NotesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { GoalsExamsPage } from './pages/GoalsExamsPage';
import { RewardsPetPage } from './pages/RewardsPetPage';
import { CalendarPage } from './pages/CalendarPage';
import { SettingsPage } from './pages/SettingsPage';

const AppShell: React.FC = () => {
  const { activePage, toasts, dismissToast, state } = useStudy();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'focus':
        return <FocusRoomPage />;
      case 'subjects':
        return <SubjectsPage />;
      case 'tasks':
        return <TasksPage />;
      case 'planner':
        return <PlannerPage />;
      case 'habits':
        return <HabitsPage />;
      case 'revision':
        return <RevisionPage />;
      case 'notes':
        return <NotesPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'goals':
        return <GoalsExamsPage />;
      case 'rewards':
        return <RewardsPetPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar />
        <FeatureNav />
        <main className="flex-1 px-4 lg:px-8 py-4 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={state.settings.reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={state.settings.reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <GlobalSearchModal />
      <QuickCaptureModal />
      <OnboardingModal />

      {/* Toast Stack */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 z-50 space-y-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bloom-card p-3.5 shadow-lg flex items-start justify-between gap-2"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div>
              <div className="text-xs font-semibold">{t.title}</div>
              {t.description && (
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {t.description}
                </div>
              )}
            </div>
            <button onClick={() => dismissToast(t.id)} className="p-0.5 opacity-50 hover:opacity-100 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export function App() {
  return (
    <StudyProvider>
      <AppShell />
    </StudyProvider>
  );
}

export default App;
