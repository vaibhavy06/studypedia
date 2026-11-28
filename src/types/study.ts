export type ThemeId = 'rose' | 'lavender' | 'sage' | 'cream' | 'midnight' | 'monochrome';

export type PetType = 'cat' | 'bunny' | 'frog' | 'bear' | 'cloud' | 'plant';

export type PageId =
  | 'dashboard'
  | 'planner'
  | 'subjects'
  | 'tasks'
  | 'focus'
  | 'analytics'
  | 'calendar'
  | 'notes'
  | 'revision'
  | 'habits'
  | 'goals'
  | 'rewards'
  | 'settings';

export type TopicStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_revision';
export type PriorityLevel = 'low' | 'medium' | 'high';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type ConfidenceLevel = 'very_weak' | 'weak' | 'average' | 'strong' | 'mastered';

export type TaskCategory =
  | 'Study'
  | 'Homework'
  | 'Assignment'
  | 'Exam Prep'
  | 'Project'
  | 'Revision'
  | 'Reading'
  | 'Personal';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

export type DistractionType =
  | 'Social Media'
  | 'Phone'
  | 'Random Thoughts'
  | 'Hunger'
  | 'Noise'
  | 'Other';

export type MoodType = 'calm' | 'focused' | 'happy' | 'tired' | 'overwhelmed' | 'inspired';

export interface Subject {
  id: string;
  name: string;
  color: string;
  icon: string;
  coverImage: string;
  description: string;
  semester: string;
  examDate?: string;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  archived?: boolean;
  createdAt: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  unit: string;
  chapter: string;
  title: string;
  status: TopicStatus;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  notes: string;
  estimatedMinutes: number;
  actualMinutes: number;
  lastStudiedDate?: string;
  nextRevisionDate?: string;
  revisionStage: number; // 0..5 (1,3,7,14,30 days)
  confidence: ConfidenceLevel;
  order: number;
}

export interface SubtaskItem {
  id: string;
  title: string;
  done: boolean;
}

export interface StudyTask {
  id: string;
  title: string;
  description: string;
  subjectId?: string;
  category: TaskCategory;
  priority: PriorityLevel;
  deadline: string; // YYYY-MM-DD
  status: TaskStatus;
  estimatedMinutes: number;
  actualMinutes: number;
  tags: string[];
  checklist: SubtaskItem[];
  notes: string;
  recurring?: 'none' | 'daily' | 'weekly';
  createdAt: string;
  completedAt?: string;
}

export interface DistractionEntry {
  id: string;
  type: DistractionType;
  timestamp: string;
}

export interface FocusSession {
  id: string;
  subjectId?: string;
  taskId?: string;
  mode: 'pomodoro' | 'deep50' | 'deep90' | 'custom' | 'stopwatch';
  plannedMinutes: number;
  actualMinutes: number;
  completedAt: string; // ISO
  date: string; // YYYY-MM-DD
  notes: string;
  goal: string;
  distractions: DistractionEntry[];
  focusScore: number; // 0-100
}

export interface PlannerBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g. 9.5 for 09:30
  durationMinutes: number;
  subjectId?: string;
  taskId?: string;
  title: string;
  type: 'study' | 'break' | 'exam' | 'event';
  priority: PriorityLevel;
  completed: boolean;
}

export interface Habit {
  id: string;
  title: string;
  category: 'Study' | 'Health' | 'Mindfulness' | 'Coding';
  difficulty: DifficultyLevel;
  targetPerWeek: number;
  logs: Record<string, boolean>; // YYYY-MM-DD -> completed
  reminderTime?: string;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: 'Study Notes' | 'Daily Journal' | 'Brain Dump' | 'Lecture Notes' | 'Ideas';
  subjectId?: string;
  tags: string[];
  pinned: boolean;
  checklist: SubtaskItem[];
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReflection {
  id: string;
  date: string;
  learned: string;
  distracted: string;
  accomplished: string;
  improve: string;
  mood: MoodType;
}

export interface Exam {
  id: string;
  name: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue?: string;
  syllabusNotes: string;
  priority: PriorityLevel;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: 'Academic' | 'Coding' | 'Reading' | 'Consistency' | 'Personal';
  target: number;
  current: number;
  unit: string;
  deadline: string;
  priority: PriorityLevel;
  milestones: GoalMilestone[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'achievement' | 'revision' | 'exam' | 'streak';
  read: boolean;
  createdAt: string;
}

export interface UserSettings {
  name: string;
  avatar: string;
  semester?: string;
  theme: ThemeId;
  coverImageId: string;
  focusBackgroundId: string;
  dailyGoalHours: number;
  weeklyGoalHours: number;
  pomodoroWork: number;
  shortBreak: number;
  longBreak: number;
  petType: PetType;
  petName: string;
  petEnergy: number;
  xp: number;
  unlockedAchievements: string[];
  dailyRewardClaimedDate?: string;
  notificationsEnabled: boolean;
  browserNotifications: boolean;
  reducedMotion: boolean;
  onboardingCompleted: boolean;
  sidebarCollapsed: boolean;
  moodToday?: MoodType;
  revisionIntervals: number[];
}

export interface StudyBloomState {
  settings: UserSettings;
  subjects: Subject[];
  topics: Topic[];
  tasks: StudyTask[];
  sessions: FocusSession[];
  plannerBlocks: PlannerBlock[];
  habits: Habit[];
  notes: NoteItem[];
  reflections: DailyReflection[];
  exams: Exam[];
  goals: Goal[];
  notifications: NotificationItem[];
}
