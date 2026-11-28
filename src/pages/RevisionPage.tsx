import React, { useMemo, useState } from 'react';
import { BookOpen, Repeat, Sparkles } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import type { ConfidenceLevel } from '../types/study';

const CONFIDENCE_OPTIONS: Array<{ id: ConfidenceLevel; label: string; bg: string }> = [
  { id: 'very_weak', label: 'Very Weak (1d)', bg: '#FCE7EC' },
  { id: 'weak', label: 'Weak', bg: '#FDE8DC' },
  { id: 'average', label: 'Average', bg: '#F7F1E8' },
  { id: 'strong', label: 'Strong', bg: '#E9E2FA' },
  { id: 'mastered', label: 'Mastered', bg: '#DCEBDD' },
];

export const RevisionPage: React.FC = () => {
  const { state, todayDate, dueRevisions, reviewTopic } = useStudy();
  const [tab, setTab] = useState<'due' | 'upcoming' | 'completed'>('due');

  const upcomingRevisions = useMemo(
    () =>
      state.topics.filter(
        (t) => t.nextRevisionDate && t.nextRevisionDate > todayDate && t.status === 'completed'
      ),
    [state.topics, todayDate]
  );

  const completedRevisions = useMemo(
    () => state.topics.filter((t) => t.revisionStage > 0),
    [state.topics]
  );

  const neglectedTopics = useMemo(
    () =>
      state.topics.filter(
        (t) =>
          t.status === 'needs_revision' ||
          t.confidence === 'very_weak' ||
          t.confidence === 'weak' ||
          (t.nextRevisionDate && t.nextRevisionDate < todayDate)
      ),
    [state.topics, todayDate]
  );

  const list = tab === 'due' ? dueRevisions : tab === 'upcoming' ? upcomingRevisions : completedRevisions;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Revision Rescue Banner */}
      <div className="bloom-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ backgroundColor: 'var(--bg-soft)' }}>
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-2xl bg-white/75 text-lg">📖</span>
          <div>
            <h3 className="font-serif-display text-lg font-semibold flex items-center gap-1.5">
              Revision Rescue <Sparkles className="w-4 h-4" />
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {neglectedTopics.length > 0
                ? `${neglectedTopics.length} topics need gentle reinforcement before they fade. Spaced intervals: ${state.settings.revisionIntervals.join('d, ')}d.`
                : 'Your memory garden is thriving! No neglected topics right now.'}
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold px-3.5 py-2 rounded-full bg-white/80 tabular-nums" style={{ color: '#353535' }}>
          {dueRevisions.length} due today
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'due', label: `Due & Overdue (${dueRevisions.length})` },
            { id: 'upcoming', label: `Upcoming (${upcomingRevisions.length})` },
            { id: 'completed', label: `Reviewed (${completedRevisions.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: tab === t.id ? 'var(--bg-soft)' : 'var(--bg-surface)',
              border: '1px solid var(--border-soft)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Revision Queue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.length === 0 ? (
          <div className="bloom-card p-8 text-center md:col-span-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Nothing in this revision bucket right now 🌷
          </div>
        ) : (
          list.map((topic) => {
            const sub = state.subjects.find((s) => s.id === topic.subjectId);
            return (
              <div key={topic.id} className="bloom-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                      <BookOpen className="w-3.5 h-3.5" />
                      {sub ? `${sub.icon} ${sub.name}` : 'Subject'} · {topic.unit}
                    </div>
                    <h4 className="font-serif-display text-base font-semibold mt-1">{topic.title}</h4>
                  </div>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full flex items-center gap-1 tabular-nums" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <Repeat className="w-3 h-3" /> Stage {topic.revisionStage}
                  </span>
                </div>

                {topic.notes && (
                  <p className="text-xs p-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                    {topic.notes}
                  </p>
                )}

                <div className="text-[11px] flex items-center justify-between" style={{ color: 'var(--text-secondary)' }}>
                  <span>Last revised: {topic.lastStudiedDate ?? '—'}</span>
                  <span>Next due: {topic.nextRevisionDate ?? todayDate}</span>
                </div>

                <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--border-soft)' }}>
                  <div className="text-[11px] font-semibold">Rate confidence to schedule next review:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CONFIDENCE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => reviewTopic(topic.id, opt.id)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium hover:opacity-85 cursor-pointer"
                        style={{ backgroundColor: opt.bg, color: '#353535' }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
