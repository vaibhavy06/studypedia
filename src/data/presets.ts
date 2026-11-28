import type { StudyBloomState, ThemeId, PetType } from '../types/study';

export interface AestheticImage {
  id: string;
  title: string;
  url: string;
  fallbackGradient: string;
  category: 'desk' | 'library' | 'rain' | 'coffee' | 'reading';
}

export const AESTHETIC_IMAGES: AestheticImage[] = [
  {
    id: 'cozy-desk',
    title: 'Warm Desk & Morning Light',
    url: 'https://images.unsplash.com/photo-1519682577862-22b62b24e493?auto=format&fit=crop&w=1400&q=80',
    fallbackGradient: 'linear-gradient(135deg, #FCE7EC 0%, #F7F1E8 55%, #DCEBDD 100%)',
    category: 'desk',
  },
  {
    id: 'study-coffee',
    title: 'Notebook & Warm Latte',
    url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1400&q=80',
    fallbackGradient: 'linear-gradient(135deg, #F7F1E8 0%, #FCE7EC 60%, #E9E2FA 100%)',
    category: 'coffee',
  },
  {
    id: 'rainy-window',
    title: 'Soft Rainy Window',
    url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1400&q=80',
    fallbackGradient: 'linear-gradient(135deg, #DCEBDD 0%, #E9E2FA 60%, #F7F1E8 100%)',
    category: 'rain',
  },
  {
    id: 'aesthetic-library',
    title: 'Quiet Library Corner',
    url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1400&q=80',
    fallbackGradient: 'linear-gradient(135deg, #F5E6D3 0%, #FCE7EC 100%)',
    category: 'library',
  },
  {
    id: 'flowers-books',
    title: 'Flowers & Open Pages',
    url: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1400&q=80',
    fallbackGradient: 'linear-gradient(135deg, #FCE7EC 0%, #FDE8DC 55%, #FFFDF9 100%)',
    category: 'reading',
  },
  {
    id: 'minimal-stationery',
    title: 'Minimal Stationery & Lamp',
    url: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1400&q=80',
    fallbackGradient: 'linear-gradient(135deg, #E9E2FA 0%, #FCE7EC 100%)',
    category: 'desk',
  },
];

export const THEMES: Array<{ id: ThemeId; name: string; swatch: string; desc: string }> = [
  { id: 'rose', name: 'Blush Rose', swatch: '#F3B8C6', desc: 'Soft cream & blush pink' },
  { id: 'lavender', name: 'Soft Lavender', swatch: '#C5B4EF', desc: 'Dreamy lilac & pearl' },
  { id: 'sage', name: 'Matcha Sage', swatch: '#A4CCA9', desc: 'Botanical calm green' },
  { id: 'cream', name: 'Warm Latte', swatch: '#D9AE82', desc: 'Oat milk & linen' },
  { id: 'midnight', name: 'Midnight Study', swatch: '#272734', desc: 'Cozy late-night dark' },
  { id: 'monochrome', name: 'Minimal Ink', swatch: '#262626', desc: 'Crisp editorial mono' },
];

export const PET_OPTIONS: Array<{
  id: PetType;
  name: string;
  emoji: string;
  stages: string[];
  description: string;
}> = [
  { id: 'cat', name: 'Mochi Cat', emoji: '🐱', stages: ['🐾', '🐱', '😺', '👑🐱'], description: 'Purrs softly while you focus' },
  { id: 'bunny', name: 'Clover Bunny', emoji: '🐰', stages: ['🌱', '🐇', '🐰', '🌸🐰'], description: 'Hops happily at every milestone' },
  { id: 'frog', name: 'Matcha Frog', emoji: '🐸', stages: ['🫧', '🐸', '🌿🐸', '👑🐸'], description: 'Loves rainy window sessions' },
  { id: 'bear', name: 'Honey Bear', emoji: '🐻', stages: ['🍯', '🧸', '🐻', '🎓🐻'], description: 'Cozy study buddy with warm tea' },
  { id: 'cloud', name: 'Nimbo Cloud', emoji: '☁️', stages: ['🌫️', '☁️', '🌈☁️', '✨☁️'], description: 'Floats calmly above distractions' },
  { id: 'plant', name: 'Bloom Sprout', emoji: '🌱', stages: ['🌰', '🌱', '🌷', '🌸🌳'], description: 'Grows petals as your hours add up' },
];

export const MOTIVATIONAL_QUOTES = [
  { text: 'Small steps. Soft days. Big dreams.', author: 'Study Bloom' },
  { text: 'A little progress every day adds up to big results.', author: 'Satya Nani' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'Gentle consistency beats intense burnout every single time.', author: 'Study Bloom' },
  { text: 'You do not have to see the whole staircase, just take the first step.', author: 'Martin Luther King Jr.' },
  { text: 'Your future self is watching you right now through memories.', author: 'Aubrey de Grey' },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xp: number;
  category: 'Focus' | 'Consistency' | 'Mastery' | 'Habits';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_focus', title: 'First Focus', description: 'Complete your first focus session', emoji: '🌷', xp: 50, category: 'Focus' },
  { id: 'study_sprout', title: 'Study Sprout', description: 'Log 5+ hours of total study', emoji: '🌱', xp: 100, category: 'Focus' },
  { id: 'deep_work', title: 'Deep Work', description: 'Complete 10 focus sessions', emoji: '🎧', xp: 150, category: 'Focus' },
  { id: 'consistency_club', title: 'Consistency Club', description: 'Maintain a 7-day study streak', emoji: '🔥', xp: 200, category: 'Consistency' },
  { id: 'syllabus_slayer', title: 'Syllabus Slayer', description: 'Complete all topics in a subject', emoji: '📚', xp: 250, category: 'Mastery' },
  { id: 'revision_master', title: 'Revision Master', description: 'Complete 15+ spaced-repetition reviews', emoji: '📖', xp: 180, category: 'Mastery' },
  { id: 'task_bloom', title: 'Task Bloom', description: 'Complete 10+ tasks', emoji: '✅', xp: 120, category: 'Habits' },
  { id: 'early_bird', title: 'Early Bird', description: 'Study before 8:00 AM', emoji: '🌅', xp: 90, category: 'Consistency' },
  { id: 'night_owl', title: 'Night Owl', description: 'Study after 10:00 PM', emoji: '🌙', xp: 90, category: 'Consistency' },
];

export function createInitialState(): StudyBloomState {
  return {
    settings: {
      name: '',
      avatar: '☁️',
      theme: 'rose',
      coverImageId: 'cozy-desk',
      focusBackgroundId: 'rainy-window',
      dailyGoalHours: 2,
      weeklyGoalHours: 12,
      pomodoroWork: 25,
      shortBreak: 5,
      longBreak: 15,
      petType: 'cat',
      petName: 'Mochi',
      petEnergy: 50,
      xp: 0,
      unlockedAchievements: [],
      notificationsEnabled: true,
      browserNotifications: false,
      reducedMotion: false,
      onboardingCompleted: false,
      sidebarCollapsed: false,
      revisionIntervals: [1, 3, 7, 14, 30],
    },
    subjects: [],
    topics: [],
    tasks: [],
    sessions: [],
    plannerBlocks: [],
    habits: [],
    notes: [],
    reflections: [],
    exams: [],
    goals: [],
    notifications: [],
  };
}
