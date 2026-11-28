import React, { useMemo, useState } from 'react';
import { BookOpen, CheckSquare, FileText, Flame, Search, Target, X } from 'lucide-react';
import { useStudy } from '../../store/StudyContext';
import type { PageId } from '../../types/study';

export const GlobalSearchModal: React.FC = () => {
  const { state, searchOpen, setSearchOpen, setActivePage } = useStudy();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const items: Array<{ id: string; title: string; subtitle: string; page: PageId; kind: string }> = [];

    state.subjects.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)) {
        items.push({ id: s.id, title: `${s.icon} ${s.name}`, subtitle: s.description, page: 'subjects', kind: 'Subject' });
      }
    });
    state.topics.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.chapter.toLowerCase().includes(q)) {
        items.push({ id: t.id, title: t.title, subtitle: `${t.unit} · ${t.chapter}`, page: 'subjects', kind: 'Topic' });
      }
    });
    state.tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)) {
        items.push({ id: t.id, title: t.title, subtitle: `${t.category} · Due ${t.deadline}`, page: 'tasks', kind: 'Task' });
      }
    });
    state.notes.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        items.push({ id: n.id, title: n.title, subtitle: n.category, page: 'notes', kind: 'Note' });
      }
    });
    state.exams.forEach((e) => {
      if (e.name.toLowerCase().includes(q)) {
        items.push({ id: e.id, title: e.name, subtitle: `Exam on ${e.date}`, page: 'goals', kind: 'Exam' });
      }
    });
    state.goals.forEach((g) => {
      if (g.title.toLowerCase().includes(q)) {
        items.push({ id: g.id, title: g.title, subtitle: `${g.current}/${g.target} ${g.unit}`, page: 'goals', kind: 'Goal' });
      }
    });
    state.sessions.forEach((s) => {
      if (s.goal.toLowerCase().includes(q) || s.notes.toLowerCase().includes(q)) {
        items.push({ id: s.id, title: s.goal || 'Focus Session', subtitle: `${s.actualMinutes}m on ${s.date}`, page: 'focus', kind: 'Session' });
      }
    });

    return items.slice(0, 12);
  }, [query, state]);

  if (!searchOpen) return null;

  const kindIcon = (kind: string) => {
    switch (kind) {
      case 'Subject':
      case 'Topic':
        return <BookOpen className="w-4 h-4" />;
      case 'Task':
        return <CheckSquare className="w-4 h-4" />;
      case 'Note':
        return <FileText className="w-4 h-4" />;
      case 'Session':
        return <Flame className="w-4 h-4" />;
      default:
        return <Target className="w-4 h-4" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-xl bloom-card p-4 shadow-2xl"
        style={{ backgroundColor: 'var(--bg-surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-soft)' }}>
          <Search className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subjects, tasks, notes, topics, exams, goals..."
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 max-h-80 overflow-y-auto space-y-1">
          {!query.trim() ? (
            <div className="text-xs py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
              Type to search across your entire Study Bloom workspace 🌷
            </div>
          ) : results.length === 0 ? (
            <div className="text-xs py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
              No matches found for "{query}".
            </div>
          ) : (
            results.map((item) => (
              <button
                key={`${item.kind}-${item.id}`}
                onClick={() => {
                  setActivePage(item.page);
                  setSearchOpen(false);
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span style={{ color: 'var(--accent-primary)' }}>{kindIcon(item.kind)}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.title}</div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--bg-soft)' }}>
                  {item.kind}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
