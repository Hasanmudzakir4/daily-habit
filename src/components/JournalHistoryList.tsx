import React, { useState } from "react";
import { Search, Sparkles, Filter, Trash2, Calendar, Smile } from "lucide-react";
import { JournalEntry, DailyMood } from "../types";

interface JournalHistoryListProps {
  entries: JournalEntry[];
  onDeleteEntry: (id: string) => void;
}

export const JournalHistoryList: React.FC<JournalHistoryListProps> = ({
  entries,
  onDeleteEntry,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>("All");

  const getMoodConfig = (mood: DailyMood) => {
    switch (mood) {
      case "Happy":
        return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50", emoji: "🟢 Happy" };
      case "Stres":
        return { bg: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50", emoji: "🔴 Stres" };
      case "Sad":
        return { bg: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/30 dark:text-sky-400 dark:border-sky-900/50", emoji: "🔵 Sad" };
      case "Calm":
        return { bg: "bg-indigo-50 text-indigo-750 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-900/50", emoji: "🟣 Calm" };
      case "Productive":
        return { bg: "bg-amber-50 text-amber-700 border-amber-220 dark:bg-amber-950/30 dark:text-amber-405 dark:border-amber-900/50", emoji: "🟡 Productive" };
      case "Anxious":
        return { bg: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-900/50", emoji: "🟠 Anxious" };
      default:
        return { bg: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800", emoji: "⚪ Lainnya" };
    }
  };

  const getMoodScoreLabel = (score: number) => {
    const stars = "★".repeat(score) + "☆".repeat(5 - score);
    return `${stars} (${score}/5)`;
  };

  const formatIndoDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      
      const options: Intl.DateTimeFormatOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      };
      return date.toLocaleDateString("id-ID", options);
    } catch {
      return dateStr;
    }
  };

  // Filter & Search entries
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.journal_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.ai_coach_feedback.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.habits_tracked.some((h) => h.habit_name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesMood = selectedMoodFilter === "All" || entry.daily_mood === selectedMoodFilter;

    return matchesSearch && matchesMood;
  });

  return (
    <div className="space-y-4" id="journal-history-list">
      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-[#121824] border border-slate-200/85 dark:border-slate-805 rounded-[24px] p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari kata kunci, habit, coach..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#fcfbf9] dark:bg-[#151c2c] border border-slate-200/80 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-850 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-150 focus:border-indigo-650 transition duration-150"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-xs font-bold text-slate-550 dark:text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Saring Mood:
          </span>
          <div className="flex flex-wrap gap-1.5 animate-fade-in">
            {["All", "Happy", "Stres", "Sad", "Calm", "Productive", "Anxious"].map((mood) => (
              <button
                key={mood}
                onClick={() => setSelectedMoodFilter(mood)}
                className={`text-xs py-1.5 px-3 rounded-full border transition duration-150 cursor-pointer select-none ${
                  selectedMoodFilter === mood
                    ? "bg-indigo-650 border-indigo-650 text-white font-semibold"
                    : "bg-slate-50 dark:bg-[#151c2c] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1e293b]"
                }`}
              >
                {mood === "All" ? "Semua" : mood}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white dark:bg-[#121824] border border-dashed border-slate-200 dark:border-slate-800 rounded-[32px] py-12 flex flex-col items-center justify-center text-center p-6 text-slate-850 dark:text-slate-300" id="empty-history-visual">
          <Smile className="w-12 h-12 text-slate-400 dark:text-slate-600 mb-3" />
          <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">Tidak menemukan riwayat log yang sesuai.</p>
          <p className="text-slate-500 text-xs mt-1">Ganti filter pencarian atau tulis cerita baru hari ini!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5" id="history-cards-grid">
          {filteredEntries.map((entry) => {
            const mood = getMoodConfig(entry.daily_mood);
            return (
              <div
                key={entry.id}
                className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 rounded-[28px] p-6 shadow-sm hover:shadow-md hover:border-slate-300/40 dark:hover:border-slate-700/50 transition duration-200 flex flex-col justify-between text-slate-800 dark:text-slate-100 animate-fade-in"
                id={`entry-card-${entry.id}`}
              >
                {/* Card Top: Date, Mood Badge */}
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <div className="flex flex-col">
                    <span className="text-slate-900 dark:text-white font-display font-bold text-sm tracking-tight flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> {formatIndoDate(entry.date)}
                    </span>
                    <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-bold mt-0.5">
                      {getMoodScoreLabel(entry.mood_score)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold py-1 px-2.5 rounded-lg border ${mood.bg}`}>
                      {mood.emoji}
                    </span>
                    <button
                      onClick={() => onDeleteEntry(entry.id)}
                      title="Hapus log harian"
                      className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Journal Text narrative */}
                <div className="mb-4 leading-relaxed text-sm bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/80 p-3.5 rounded-2xl italic text-slate-750 dark:text-slate-300 font-medium">
                  "{entry.journal_text}"
                </div>

                {/* Habits tracking section */}
                <div className="mb-4">
                  <p className="text-xs font-bold text-slate-550 dark:text-slate-450 uppercase tracking-wider mb-2">
                    Pelacakan Kebiasaan Hari Ini:
                  </p>
                  {entry.habits_tracked.length === 0 ? (
                    <span className="text-slate-400 dark:text-slate-500 italic text-xs">
                      Tidak ada catatan kebiasaan dlm teks jurnal ini.
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-2 animate-fade-in">
                      {entry.habits_tracked.map((habit, hIdx) => {
                        const isDone = habit.status.toLowerCase() === "done";
                        return (
                          <span
                            key={hIdx}
                            className={`inline-flex items-center gap-1.5 text-xs py-1 px-3 rounded-full border ${
                              isDone
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/40 font-semibold"
                                : "bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-900 dark:border-slate-800 line-through decoration-slate-350 dark:decoration-slate-600"
                            }`}
                          >
                            <span>{isDone ? "✓" : "✗"}</span>
                            <span>{habit.habit_name}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                 {/* Daily Insight Box */}
                <div className="bg-gradient-to-tr from-indigo-50/40 to-indigo-100/10 dark:from-indigo-950/20 dark:to-indigo-900/10 border border-indigo-100/60 dark:border-indigo-900/50 p-4 rounded-2xl flex items-start gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900 rounded-xl">
                    <Sparkles className="w-4 h-4 text-indigo-650 dark:text-indigo-400 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-indigo-950 dark:text-indigo-300 tracking-wider uppercase font-display block">
                      Daily Insight
                    </span>
                    <blockquote className="font-semibold text-xs md:text-sm mt-1 leading-relaxed italic text-slate-705 dark:text-slate-300">
                      "{entry.ai_coach_feedback}"
                    </blockquote>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
