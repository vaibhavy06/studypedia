import React, { useMemo, useState } from 'react';
import { Archive, ArrowLeft, BookOpen, CheckCircle2, Plus, Search, Trash2 } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import { AESTHETIC_IMAGES } from '../data/presets';
import { AestheticImage } from '../components/ui/AestheticImage';
import type { DifficultyLevel, PriorityLevel, Subject, TopicStatus } from '../types/study';

export const SubjectsPage: React.FC = () => {
  const {
    state,
    addSubject,
    updateSubject,
    deleteSubject,
    addTopic,
    addTopicsBulk,
    updateTopic,
    deleteTopic,
  } = useStudy();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  // Create Subject Form
  const [subName, setSubName] = useState('');
  const [subIcon, setSubIcon] = useState('📘');
  const [subColor, setSubColor] = useState('#F3B8C6');
  const [subSemester, setSubSemester] = useState('Sem 4');
  const [subDesc, setSubDesc] = useState('');
  const [subDifficulty, setSubDifficulty] = useState<DifficultyLevel>('medium');
  const [subPriority, setSubPriority] = useState<PriorityLevel>('medium');
  const [subExamDate, setSubExamDate] = useState('');

  // Syllabus Tracker state
  const [topicFilter, setTopicFilter] = useState<TopicStatus | 'all'>('all');
  const [topicSearch, setTopicSearch] = useState('');
  const [topicSort, setTopicSort] = useState<'order' | 'priority' | 'difficulty'>('order');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicUnit, setNewTopicUnit] = useState('Unit 1');
  const [newTopicChapter, setNewTopicChapter] = useState('Core');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const filteredSubjects = useMemo(
    () =>
      state.subjects.filter(
        (s) =>
          Boolean(s.archived) === showArchived &&
          s.name.toLowerCase().includes(search.toLowerCase())
      ),
    [state.subjects, showArchived, search]
  );

  const selectedSubject: Subject | undefined = state.subjects.find((s) => s.id === selectedSubjectId);

  const subjectTopics = useMemo(() => {
    if (!selectedSubject) return [];
    const list = state.topics.filter(
      (t) =>
        t.subjectId === selectedSubject.id &&
        (topicFilter === 'all' || t.status === topicFilter) &&
        (t.title.toLowerCase().includes(topicSearch.toLowerCase()) ||
          t.chapter.toLowerCase().includes(topicSearch.toLowerCase()))
    );
    const weight = { high: 3, medium: 2, low: 1, hard: 3, easy: 1 };
    return [...list].sort((a, b) => {
      if (topicSort === 'priority') return weight[b.priority] - weight[a.priority];
      if (topicSort === 'difficulty') return weight[b.difficulty] - weight[a.difficulty];
      return a.order - b.order;
    });
  }, [selectedSubject, state.topics, topicFilter, topicSearch, topicSort]);

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    addSubject({
      name: subName.trim(),
      icon: subIcon,
      color: subColor,
      coverImage: AESTHETIC_IMAGES[state.subjects.length % AESTHETIC_IMAGES.length].url,
      description: subDesc.trim() || 'Course syllabus & study notes',
      semester: subSemester,
      examDate: subExamDate || undefined,
      difficulty: subDifficulty,
      priority: subPriority,
    });
    setSubName('');
    setSubDesc('');
    setCreateOpen(false);
  };

  if (selectedSubject) {
    const allForSub = state.topics.filter((t) => t.subjectId === selectedSubject.id);
    const doneForSub = allForSub.filter((t) => t.status === 'completed').length;
    const pct = allForSub.length > 0 ? Math.round((doneForSub / allForSub.length) * 100) : 0;

    return (
      <div className="space-y-6 pb-20 lg:pb-8">
        <button
          onClick={() => setSelectedSubjectId(null)}
          className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-full cursor-pointer"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-soft)' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Subjects
        </button>

        <div className="bloom-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl" style={{ backgroundColor: selectedSubject.color + '44' }}>
              {selectedSubject.icon}
            </span>
            <div>
              <h2 className="font-serif-display text-2xl font-semibold">{selectedSubject.name}</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {selectedSubject.semester} · {selectedSubject.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Syllabus Progress
              </div>
              <div className="text-xl font-bold tabular-nums">
                {pct}% ({doneForSub}/{allForSub.length})
              </div>
            </div>
          </div>
        </div>

        {/* Add Topic & Bulk Add */}
        <div className="bloom-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif-display text-base font-semibold">Syllabus Tracker</h3>
            <button
              onClick={() => setBulkOpen((v) => !v)}
              className="text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              {bulkOpen ? 'Single Entry' : '+ Bulk Topic Entry'}
            </button>
          </div>

          {bulkOpen ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newTopicUnit}
                  onChange={(e) => setNewTopicUnit(e.target.value)}
                  placeholder="Unit"
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
                />
                <input
                  value={newTopicChapter}
                  onChange={(e) => setNewTopicChapter(e.target.value)}
                  placeholder="Chapter"
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
                />
              </div>
              <textarea
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder="Paste one topic per line..."
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <button
                onClick={() => {
                  addTopicsBulk(selectedSubject.id, newTopicUnit, newTopicChapter, bulkText.split('\n'));
                  setBulkText('');
                  setBulkOpen(false);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Import Topics
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTopicTitle.trim()) return;
                addTopic({
                  subjectId: selectedSubject.id,
                  unit: newTopicUnit,
                  chapter: newTopicChapter,
                  title: newTopicTitle.trim(),
                  status: 'not_started',
                  difficulty: 'medium',
                  priority: 'medium',
                  notes: '',
                  estimatedMinutes: 45,
                  actualMinutes: 0,
                  revisionStage: 0,
                  confidence: 'average',
                });
                setNewTopicTitle('');
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2"
            >
              <input
                value={newTopicUnit}
                onChange={(e) => setNewTopicUnit(e.target.value)}
                placeholder="Unit"
                className="sm:col-span-2 px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <input
                value={newTopicChapter}
                onChange={(e) => setNewTopicChapter(e.target.value)}
                placeholder="Chapter"
                className="sm:col-span-3 px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <input
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="New topic name..."
                className="sm:col-span-5 px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <button
                type="submit"
                className="sm:col-span-2 px-3 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                + Add Topic
              </button>
            </form>
          )}

          {/* Filter & Sort */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <input
              value={topicSearch}
              onChange={(e) => setTopicSearch(e.target.value)}
              placeholder="Search topics..."
              className="px-3 py-1.5 rounded-full border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as TopicStatus | 'all')}
              className="px-3 py-1.5 rounded-full border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            >
              <option value="all">All Statuses</option>
              <option value="not_started">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="needs_revision">Needs Revision</option>
            </select>
            <select
              value={topicSort}
              onChange={(e) => setTopicSort(e.target.value as 'order' | 'priority' | 'difficulty')}
              className="px-3 py-1.5 rounded-full border text-xs"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            >
              <option value="order">Default Order</option>
              <option value="priority">Sort by Priority</option>
              <option value="difficulty">Sort by Difficulty</option>
            </select>
          </div>

          {/* Topic List */}
          <div className="space-y-2">
            {subjectTopics.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
                No topics match your filters yet.
              </p>
            ) : (
              subjectTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {topic.unit} · {topic.chapter}
                    </div>
                    <div className="text-sm font-semibold">{topic.title}</div>
                    {topic.notes && (
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {topic.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={topic.status}
                      onChange={(e) => updateTopic(topic.id, { status: e.target.value as TopicStatus })}
                      className="px-2.5 py-1 rounded-full text-xs border"
                      style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="needs_revision">Needs Revision</option>
                    </select>
                    <button
                      onClick={() => deleteTopic(topic.id)}
                      className="p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                      aria-label="Delete topic"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-full border" style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}>
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subjects..."
              className="bg-transparent text-xs outline-none"
            />
          </div>
          <button
            onClick={() => setShowArchived((v) => !v)}
            className="px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: showArchived ? 'var(--bg-soft)' : 'var(--bg-surface)', border: '1px solid var(--border-soft)' }}
          >
            <Archive className="w-3.5 h-3.5" /> {showArchived ? 'Archived' : 'Active'}
          </button>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="w-4 h-4" /> New Subject
        </button>
      </div>

      {/* Subject Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredSubjects.map((sub) => {
          const topics = state.topics.filter((t) => t.subjectId === sub.id);
          const done = topics.filter((t) => t.status === 'completed').length;
          const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;
          const studyMins = state.sessions
            .filter((s) => s.subjectId === sub.id)
            .reduce((sum, s) => sum + s.actualMinutes, 0);
          const pendingTasks = state.tasks.filter((t) => t.subjectId === sub.id && t.status !== 'completed').length;

          return (
            <div key={sub.id} className="bloom-card overflow-hidden flex flex-col justify-between group">
              <div className="relative h-28">
                <AestheticImage src={sub.coverImage} alt={sub.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{sub.icon}</span>
                    <span className="font-serif-display font-semibold text-base">{sub.name}</span>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">
                    {sub.semester}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {sub.description}
                </p>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span>Syllabus ({done}/{topics.length})</span>
                    <span className="font-semibold">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: sub.color }} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <span className="tabular-nums">⏱️ {(studyMins / 60).toFixed(1)}h studied</span>
                  <span className="tabular-nums">✅ {pendingTasks} pending</span>
                  {sub.examDate && <span>📅 {sub.examDate}</span>}
                </div>

                <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border-soft)' }}>
                  <button
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className="text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Open Syllabus
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateSubject(sub.id, { archived: !sub.archived })}
                      className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
                      title={sub.archived ? 'Unarchive' : 'Archive'}
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteSubject(sub.id)}
                      className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
                      title="Delete subject"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Subject Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setCreateOpen(false)}>
          <form
            onSubmit={handleCreateSubject}
            className="w-full max-w-md bloom-card p-6 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif-display text-lg font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Create Subject
            </h3>
            <div className="grid grid-cols-4 gap-2">
              <input
                value={subIcon}
                onChange={(e) => setSubIcon(e.target.value)}
                className="px-3 py-2 rounded-xl border text-center text-base"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <input
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="Subject name"
                className="col-span-3 px-3 py-2 rounded-xl border text-xs outline-none"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
            <input
              value={subDesc}
              onChange={(e) => setSubDesc(e.target.value)}
              placeholder="Short description..."
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                value={subSemester}
                onChange={(e) => setSubSemester(e.target.value)}
                placeholder="Semester"
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
              <select
                value={subDifficulty}
                onChange={(e) => setSubDifficulty(e.target.value as DifficultyLevel)}
                className="px-2 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select
                value={subPriority}
                onChange={(e) => setSubPriority(e.target.value as PriorityLevel)}
                className="px-2 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              >
                <option value="low">Low Prio</option>
                <option value="medium">Med Prio</option>
                <option value="high">High Prio</option>
              </select>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>Accent Color</span>
              <input type="color" value={subColor} onChange={(e) => setSubColor(e.target.value)} />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>Exam Date (optional)</span>
              <input
                type="date"
                value={subExamDate}
                onChange={(e) => setSubExamDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl border text-xs"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-app)' }}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-full text-xs cursor-pointer" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
