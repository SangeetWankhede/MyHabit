
export interface Habit {
  id: string;
  name: string;
  category: string;
  icon: string; // Emoji or icon name
  createdAt: string; // ISO Date
  streak: number;
  dailyGoal: number; // Target count per day (default 1)
}

export interface HabitLog {
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  count: number; // Current progress count
}

export type Category = 'Health' | 'Productivity' | 'Mindfulness' | 'Learning' | 'Fitness' | 'Other';

export interface AIInsight {
  title: string;
  message: string;
  type: 'encouragement' | 'suggestion' | 'analysis';
}

export const CATEGORIES: Category[] = ['Health', 'Fitness', 'Productivity', 'Mindfulness', 'Learning', 'Other'];
