export type DailyMood = "Happy" | "Stres" | "Sad" | "Calm" | "Productive" | "Anxious";

export interface HabitTracked {
  habit_name: string;
  status: "Done" | "Missed";
}

export interface JournalEntry {
  id: string;
  userId?: string;
  date: string;
  journal_text: string;
  daily_mood: DailyMood;
  mood_score: number; // 1-5
  habits_tracked: HabitTracked[];
  ai_coach_feedback: string;
  createdAt: string;
  updatedAt?: string;
}

export interface HabitDefinition {
  id: string;
  name: string;
  category: "Kesehatan" | "Mental" | "Belajar" | "Olahraga" | "Lainnya";
  iconName: string;
}
