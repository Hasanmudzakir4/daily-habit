import React, { useState } from "react";
import { Plus, ClipboardList, CheckCircle, Percent, Bookmark } from "lucide-react";
import { JournalEntry } from "../types";

interface HabitStatsProps {
  entries: JournalEntry[];
  targetHabits: string[];
  onAddHabit: (habitName: string) => void;
  onRemoveHabit: (habitName: string) => void;
}

export const HabitStats: React.FC<HabitStatsProps> = ({
  entries,
  targetHabits,
  onAddHabit,
  onRemoveHabit,
}) => {
  const [newHabitName, setNewHabitName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = newHabitName.trim();
    if (!normalized) return;

    if (targetHabits.some((h) => h.toLowerCase() === normalized.toLowerCase())) {
      setErrorMsg("Kebiasaan ini sudah ada.");
      return;
    }

    onAddHabit(normalized);
    setNewHabitName("");
    setErrorMsg("");
  };

  const calculateStats = (habitName: string) => {
    let totalMentions = 0;
    let completedCount = 0;

    entries.forEach((entry) => {
      const match = entry.habits_tracked.find(
        (h) => h.habit_name.toLowerCase() === habitName.toLowerCase()
      );
      if (match) {
        totalMentions++;
        if (match.status === "Done") {
          completedCount++;
        }
      }
    });

    const completionRate = totalMentions > 0 ? Math.round((completedCount / totalMentions) * 100) : 0;
    return { completedCount, totalMentions, completionRate };
  };

  // Gamification Leveling & Badge System
  const totalTasksCompleted = entries.reduce((acc, entry) => {
    return acc + (entry.habits_tracked ? entry.habits_tracked.filter(h => h.status === "Done").length : 0);
  }, 0);

  const totalPoints = entries.length * 3 + totalTasksCompleted;
  const level = Math.floor(totalPoints / 4) + 1;
  const xpRemainder = totalPoints % 4;
  const xpPercent = Math.min(100, Math.round((xpRemainder / 4) * 100));

  const badges = [
    {
      name: "Hydration Hero",
      icon: "💧",
      desc: "Menyelesaikan target Minum Air minimal 3 kali",
      active: entries.filter(e =>
        e.habits_tracked?.some(
          h => h.habit_name.toLowerCase().includes("minum") && h.status === "Done"
        )
      ).length >= 3,
    },
    {
      name: "Sunshiner",
      icon: "☀️",
      desc: "Memiliki kondisi mood bahagia/tenang (skor >= 4) minimal 3 hari",
      active: entries.filter(e => e.mood_score >= 4).length >= 3,
    },
    {
      name: "Consistency King",
      icon: "👑",
      desc: "Kepatuhan habit satu harian >= 60% minimal 3 hari",
      active: entries.filter(e => {
        if (!e.habits_tracked || e.habits_tracked.length === 0) return false;
        const done = e.habits_tracked.filter(h => h.status === "Done").length;
        return (done / e.habits_tracked.length) >= 0.6;
      }).length >= 3,
    },
    {
      name: "Mindful Pioneer",
      icon: "🚀",
      desc: "Melakukan perekaman log jurnal di VibeHabit minimal 4 hari",
      active: entries.length >= 4,
    },
  ];

  const activeBadges = badges.filter((b) => b.active);

  return (
    <div className="bg-white dark:bg-[#121824] border border-slate-205/65 dark:border-slate-805 rounded-[32px] p-6 shadow-sm text-slate-800 dark:text-slate-100 transition-colors duration-250" id="habit-stats-card">
      
      {/* Gamifikasi HUD Sederhana */}
      <div className="bg-[#FAF9F5]/80 dark:bg-[#151c2c]/80 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 mb-5 space-y-2.5 relative overflow-hidden" id="gamification-hud">
        <div className="absolute top-[-10px] right-[-10px] w-14 h-14 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-extrabold uppercase bg-indigo-100 dark:bg-indigo-950/65 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/60 py-0.5 px-2 rounded-md">
              Level {level}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">({totalPoints} XP)</span>
          </div>
          <span className="text-[10px] uppercase font-bold text-indigo-650 dark:text-indigo-400 tracking-wider font-mono">Mind-Body Rank</span>
        </div>

        {/* XP Bar */}
        <div className="space-y-1">
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden relative">
            <div 
              className="bg-gradient-to-r from-indigo-650 to-indigo-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${xpPercent}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center text-[9px] text-slate-550 dark:text-slate-400">
            <span>{xpRemainder}/4 XP</span>
            <span>{Math.round(xpPercent)}% selesai</span>
          </div>
        </div>

        {/* Lencana Terkunci */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">Lencana Terbuka ({activeBadges.length}/4)</span>
          <div className="flex flex-wrap gap-1.5 animate-fade-in">
            {activeBadges.map((b, idx) => (
              <span 
                key={idx} 
                className="inline-flex items-center gap-1 bg-gradient-to-r from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/10 border border-indigo-150 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-[9px] font-bold py-1 px-2.5 rounded-lg shadow-sm"
                title={b.desc}
              >
                <span>{b.icon}</span>
                <span>{b.name}</span>
              </span>
            ))}
            {activeBadges.length === 0 && (
              <span className="text-[9px] text-slate-500 dark:text-slate-450 italic">Belum ada lencana yang terbuka. Terus tulis cerita log harianmu!</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/60 rounded-xl">
          <ClipboardList className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight fixed_card_title">Target Kebiasaan</h3>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">Pantau kepatuhan kebiasaan yang sering disebut di jurnal harianmu.</p>
        </div>
      </div>

      {/* Stats list of habits with completion meter */}
      <div className="space-y-3.5 mb-5 overflow-y-auto max-h-[280px] pr-1">
        {targetHabits.length === 0 ? (
          <p className="text-slate-400 dark:text-slate-500 text-xs italic text-center py-4">Belum ada target kebiasaan ditambahkan.</p>
        ) : (
          targetHabits.map((habit) => {
            const stats = calculateStats(habit);
            return (
              <div key={habit} className="border border-slate-100 dark:border-slate-800 bg-[#FCFBF9]/80 dark:bg-[#151c2c]/40 hover:bg-slate-50 dark:hover:bg-[#1e293b]/40 p-3 rounded-xl transition duration-150 text-slate-850 dark:text-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-850 dark:text-slate-200">{habit}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-slate-105 dark:bg-[#121824] text-slate-650 dark:text-slate-350 font-mono py-0.5 px-2 rounded-md border border-slate-200 dark:border-slate-800">
                      {stats.completedCount}/{stats.totalMentions} Kali Done
                    </span>
                    <button
                      onClick={() => onRemoveHabit(habit)}
                      className="text-[10px] text-slate-450 hover:text-rose-650 dark:hover:text-rose-450 font-semibold transition cursor-pointer"
                      title="Hapus"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-amber-500 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${stats.completionRate}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-indigo-650 dark:text-indigo-400 w-8 text-right">
                    {stats.completionRate}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add targets */}
      <form onSubmit={handleCreate} className="space-y-2">
        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Tambah Habit Target:</label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Contoh: Tidur Cepat, Minum Air..."
            value={newHabitName}
            onChange={(e) => {
              setNewHabitName(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            className="flex-1 bg-[#FCFBF9] dark:bg-[#151c2c] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-650 focus:ring-1 focus:ring-indigo-150"
          />
          <button
            type="submit"
            className="bg-indigo-650 text-white rounded-xl px-3.5 flex items-center justify-center cursor-pointer transition select-none hover:bg-indigo-700 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        {errorMsg && <p className="text-[10px] text-rose-650 dark:text-rose-450 font-semibold">{errorMsg}</p>}
      </form>

      {/* Preset suggestions */}
      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-2">
          <Bookmark className="w-3 h-3 text-indigo-605" /> Ide Kebiasaan Populer:
        </span>
        <div className="flex flex-wrap gap-1.5 animate-fade-in">
          {["Minum Air", "Olahraga", "Meditasi", "Membaca", "Tidur Cepat", "Belajar"].map((suggestion) => {
            const isAdded = targetHabits.some((h) => h.toLowerCase() === suggestion.toLowerCase());
            return (
              <button
                key={suggestion}
                type="button"
                disabled={isAdded}
                onClick={() => onAddHabit(suggestion)}
                className={`text-[10px] font-bold py-1 px-2.5 rounded-lg transition cursor-pointer select-none ${
                  isAdded
                    ? "bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-transparent"
                    : "bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 border border-indigo-150 dark:border-indigo-900/60 text-indigo-700 dark:text-indigo-400"
                }`}
              >
                + {suggestion}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
