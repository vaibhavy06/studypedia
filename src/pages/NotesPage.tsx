import React, { useMemo, useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import type { MoodType, NoteItem } from '../types/study';

const NOTE_CATEGORIES: NoteItem['category'][] = [
  'Study Notes',
  'Daily Journal',
  'Brain Dump',
  'Lecture Notes',
  'Ideas',
];

export const NotesPage: React.FC = () => {
  const { state, todayDate, addNote, updateNote, deleteNote, saveReflection } = useStudy();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | NoteItem['category']>('all');

  // New note form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoteItem['category']>('Study Notes');
  const [subjectId, setSubjectId] = useState('');

  // Daily Reflection
  const existingTodayRef = state.reflections.find((r) => r.date === todayDate);
  const [learned, setLearned] = useState(existingTodayRef?.learned ?? '');
  const [distracted, setDistracted] = useState(existingTodayRef?.distracted ?? '');
  const [accomplished, setAccomplished] = useState(existingTodayRef?.accomplished ?? '');
  const [improve, setImprove] = useState(existingTodayRef?.improve ?? '');
  const [mood, setMood] = useState<MoodType>(existingTodayRef?.mood ?? state.settings.moodToday ?? 'calm');

  const filteredNotes = useMemo(
    () =>
      [...state.notes]
        .filter(
          (n) =>
            (filterCat === 'all' || n.category === filterCat) &&
            (n.title.toLowerCase().includes(search.toLowerCase()) ||
              n.content.toLowerCase().includes(search.toLowerCase()))
        )
        .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    [state.notes, filterCat, search]
  );

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notes Workspace (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim() && !content.trim()) return;
              addNote({
                title: title.trim() || 'Untitled Note',
                content: content.trim(),
                category,
                subjectId: subjectId || undefined,
                tags: [],
                pinned: false,
                checklist: [],
              });
              setTitle('');
              setContent('');
            }}
            className="bloom-card p-5 space-y-3"
          >
            <h3 className="font-serif-display text-lg font-semibold">Quick Note & Brain Dump</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border text-xs outline-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoteItem['category'])}
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                {NOTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write lecture notes, key formulas, or clear your mind..."
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none resize-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
            <div className="flex items-center justify-between gap-2">
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="px-3 py-1.5 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                <option value="">General</option>
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" /> Save Note
              </button>
            </div>
          </form>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border" style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}>
              <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="bg-transparent text-xs outline-none"
              />
            </div>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value as typeof filterCat)}
              className="px-3 py-1.5 rounded-full border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}
            >
              <option value="all">All Categories</option>
              {NOTE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Notes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredNotes.map((n) => {
              const sub = state.subjects.find((s) => s.id === n.subjectId);
              return (
                <div key={n.id} className="bloom-card p-4 space-y-2.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-serif-display font-semibold text-sm">{n.title}</h4>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => updateNote(n.id, { pinned: !n.pinned })}
                          className={`p-1 rounded-lg cursor-pointer ${n.pinned ? 'text-pink-500' : 'opacity-40 hover:opacity-100'}`}
                          title="Pin note"
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteNote(n.id)}
                          className="p-1 rounded-lg opacity-40 hover:opacity-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs whitespace-pre-line mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {n.content}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[10px] pt-2 border-t" style={{ borderColor: 'var(--border-soft)', color: 'var(--text-secondary)' }}>
                    <span>{sub ? `${sub.icon} ${sub.name}` : n.category}</span>
                    <span>{n.updatedAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Reflection (5 cols) */}
        <div className="lg:col-span-5 bloom-card p-5 space-y-4 h-fit">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">Daily Reflection ☁️</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              A gentle 2-minute check-in for {todayDate}
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold">What did I learn today?</label>
              <textarea
                rows={2}
                value={learned}
                onChange={(e) => setLearned(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border text-xs outline-none resize-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">What distracted me?</label>
              <textarea
                rows={2}
                value={distracted}
                onChange={(e) => setDistracted(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border text-xs outline-none resize-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">What did I accomplish?</label>
              <textarea
                rows={2}
                value={accomplished}
                onChange={(e) => setAccomplished(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border text-xs outline-none resize-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">What can I improve tomorrow?</label>
              <textarea
                rows={2}
                value={improve}
                onChange={(e) => setImprove(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border text-xs outline-none resize-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Mood</span>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as MoodType)}
                className="px-3 py-1.5 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                <option value="calm">☁️ Calm</option>
                <option value="focused">🎧 Focused</option>
                <option value="happy">🌷 Happy</option>
                <option value="inspired">✨ Inspired</option>
                <option value="tired">🍵 Tired</option>
                <option value="overwhelmed">🌧️ Gentle Day</option>
              </select>
            </div>

            <button
              onClick={() =>
                saveReflection({
                  date: todayDate,
                  learned,
                  distracted,
                  accomplished,
                  improve,
                  mood,
                })
              }
              className="w-full py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Save Today's Reflection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
