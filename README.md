# Study Bloom 🌷

A cozy, aesthetic study companion for students — plan your semester, track focus sessions, build habits, and grow a little digital pet along the way.

## Features

- **Dashboard** — daily goal ring, focus timer, today's tasks, weekly study chart, upcoming exams, mood logger
- **Subjects & Syllabus** — subjects with color/icon/cover, topic-level syllabus progress tracking
- **Tasks & Planner** — to-dos with priorities, deadlines, checklists, and a smart study planner
- **Focus Room** — Pomodoro / deep-work / stopwatch timer with distraction logging and focus scores
- **Spaced Repetition** — automatic revision scheduling (1, 3, 7, 14, 30 day intervals) with confidence ratings
- **Habits & Streaks** — daily habit logging with weekly targets
- **Notes & Journals** — pinned notes, tags, checklists, daily reflections
- **Goals & Exams** — goal tracking with milestones and exam countdowns
- **Analytics** — study hours, productivity score breakdown, focus trends
- **Rewards & Pet** — XP, levels, achievements, and a study companion pet that grows with your hours
- **Calendar** — month view of sessions, tasks, and planner blocks
- **Themes** — Blush Rose, Soft Lavender, Matcha Sage, Warm Latte, Midnight Study, Minimal Ink

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Framer Motion, Recharts, canvas-confetti, lucide-react

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — start dev server
- `npm run build` — typecheck + production build
- `npm run lint` — oxlint
- `npm run preview` — preview production build

## Data

All data is stored locally in the browser (`localStorage`, key `study_bloom_state_v2`). Use **Settings → Export JSON Backup** to back up, and **Import JSON Backup** to restore. **Reset All Data** wipes everything and restarts onboarding.
