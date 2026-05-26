import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Flame,
  Activity,
  Heart,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
  Award,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Compass,
  LogOut,
  Sun,
  Moon
} from "lucide-react";
import { JournalEntry, DailyMood } from "./types";
import { JournalInput } from "./components/JournalInput";
import { DashboardCharts } from "./components/DashboardCharts";
import { JournalHistoryList } from "./components/JournalHistoryList";
import { HabitStats } from "./components/HabitStats";
import { LandingPage } from "./components/LandingPage";

// Helper to get formatted dates relative to today
const getRelativeDateString = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
};

const DEFAULT_HABITS = [
  "Minum Air",
  "Olahraga",
  "Meditasi",
  "Membaca",
  "Tidur Cepat",
];

export default function App() {
  // Navigation Routing Mode (landing page or core dashboard)
  const [currentView, setCurrentView] = useState<"landing" | "dashboard">("landing");

  // Core App states backed up to LocalStorage
  const [targetHabits, setTargetHabits] = useState<string[]>(() => {
    const cached = localStorage.getItem("vibe_habit_targets_local");
    return cached ? JSON.parse(cached) : DEFAULT_HABITS;
  });

  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    const cached = localStorage.getItem("vibe_habit_entries_local");
    if (cached) return JSON.parse(cached);

    // Initial seed on first run for visual engagement
    return [
      {
        id: "entry_seed_4",
        date: getRelativeDateString(4),
        journal_text: "Hari ini sangat produktif! Bangun pagi jam 6, lalu olahraga sirkuit selama 30 menit. Berhasil minum air 3 liter sepanjang hari dan menyelesaikan target coding modul VibeHabit. Mood bener-bener gembira dan tenang.",
        daily_mood: "Productive",
        mood_score: 5,
        habits_tracked: [
          { habit_name: "Olahraga", status: "Done" },
          { habit_name: "Minum Air", status: "Done" },
          { habit_name: "Belajar", status: "Done" }
        ],
        ai_coach_feedback: "Luar biasa! Konsistensi tinggi dan menjaga hidrasi adalah kunci performa puncakmu. Pertahankan semangat ini!",
        createdAt: new Date().toISOString()
      },
      {
        id: "entry_seed_3",
        date: getRelativeDateString(3),
        journal_text: "Aduh, hari ini rasanya kacau sekali. Rencana jogging sore gagal total karena hujan deras dan lembur ngerjain project kantor. Minum air pun sedikit sekali hanya 1 botol. Merasa stres banget.",
        daily_mood: "Stres",
        mood_score: 1,
        habits_tracked: [
          { habit_name: "Olahraga", status: "Missed" },
          { habit_name: "Minum Air", status: "Missed" }
        ],
        ai_coach_feedback: "Ingatlah bahwa hari yang berat adalah bagian dari proses; tidak apa-apa jika sesaat meleset, selalu ada esok untuk bernapas lega.",
        createdAt: new Date().toISOString()
      },
      {
        id: "entry_seed_2",
        date: getRelativeDateString(2),
        journal_text: "Hari ini santai sekali. Meditasi pagi 15 menit buat pikiran adem. Bisa baca buku novel favorit sambil minum teh hangat. Sempat minum air putih yang cukup juga, sekitar 2 liter. Tenang banget rasanya.",
        daily_mood: "Calm",
        mood_score: 4,
        habits_tracked: [
          { habit_name: "Meditasi", status: "Done" },
          { habit_name: "Membaca", status: "Done" },
          { habit_name: "Minum Air", status: "Done" }
        ],
        ai_coach_feedback: "Pikiran yang tenang adalah rumah terbaik untuk ide-ide hebat; keputusanmu meluangkan waktu untuk jeda hari ini sangatlah bijak.",
        createdAt: new Date().toISOString()
      }
    ];
  });

  // Dark/Light Mode state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("vibehabit_theme") === "dark";
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"daily-log" | "analytics">("daily-log");

  // Weekly Coach Analytics States
  const [weeklyAnalysis, setWeeklyAnalysis] = useState<any>(null);
  const [isAnalyzingWeekly, setIsAnalyzingWeekly] = useState(false);
  const [weeklyAnalysisError, setWeeklyAnalysisError] = useState<string | null>(null);

  // Sync state data to LocalStorage
  useEffect(() => {
    localStorage.setItem("vibe_habit_targets_local", JSON.stringify(targetHabits));
  }, [targetHabits]);

  useEffect(() => {
    localStorage.setItem("vibe_habit_entries_local", JSON.stringify(entries));
  }, [entries]);

  // Synchronize Dark Mode tailwind class on document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("vibehabit_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("vibehabit_theme", "light");
    }
  }, [isDarkMode]);

  // Symmetrical operations handlers
  const handleAddEntry = (entry: JournalEntry) => {
    const filtered = entries.filter((e) => e.date !== entry.date);
    const updated = [entry, ...filtered].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    setEntries(updated);
    triggerNotification("Analisa Jurnal Berhasil! Riwayat & Dashboard telah terupdate.");
  };

  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    triggerNotification("Log Jurnal telah dihapus.");
  };

  const handleAddTargetHabit = (name: string) => {
    if (targetHabits.some((h) => h.toLowerCase() === name.toLowerCase())) {
      triggerNotification(`Habit "${name}" sudah terdaftar.`);
      return;
    }
    const updated = [...targetHabits, name];
    setTargetHabits(updated);
    triggerNotification(`Habit "${name}" berhasil ditambahkan ke daftar target.`);
  };

  const handleRemoveTargetHabit = (name: string) => {
    const updated = targetHabits.filter((h) => h !== name);
    setTargetHabits(updated);
    triggerNotification(`Habit "${name}" dihapus dari daftar target.`);
  };

  const handleGetWeeklyAnalysis = async () => {
    if (entries.length === 0) {
      setWeeklyAnalysisError("Belum ada entri log harian untuk dianalisis.");
      return;
    }
    setIsAnalyzingWeekly(true);
    setWeeklyAnalysisError(null);
    try {
      const response = await fetch("/api/weekly-analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          entries: entries.slice(0, 7), // Analyse up to last 7 days of logs
          targetHabits
        })
      });
      if (!response.ok) {
        throw new Error("Gagal memperoleh saran mingguan dari AI server.");
      }
      const data = await response.json();
      setWeeklyAnalysis(data);
      triggerNotification("Analisis AI Mendalam Minggu Ini berhasil dirangkum!");
    } catch (error: any) {
      console.error(error);
      setWeeklyAnalysisError(error.message || "Gagal menghubungkan ke AI Coach.");
    } finally {
      setIsAnalyzingWeekly(false);
    }
  };

  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  const resetAllState = () => {
    if (confirm("Apakah Anda yakin ingin mengatur ulang data log ke setelan awal?")) {
      localStorage.removeItem("vibe_habit_entries_local");
      localStorage.removeItem("vibe_habit_targets_local");
      window.location.reload();
    }
  };

  // Metrics Calculations
  const calculateStreak = () => {
    if (entries.length === 0) return 0;
    
    // Sort unique dates descending
    const rawDates = entries.map((e) => e.date);
    const uniqueDates = rawDates.filter((v, i, self) => self.indexOf(v) === i);
    const sortedDates = uniqueDates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 0;
    const todayStr = new Date().toISOString().split("T")[0];
    const yesterdayStr = getRelativeDateString(1);

    // If there is no log today or yesterday, streak is broken
    if (sortedDates[0] !== todayStr && sortedDates[0] !== yesterdayStr) {
      return 0;
    }

    let checkDateObj = new Date(sortedDates[0]);
    streak = 1;

    for (let i = 1; i < sortedDates.length; i++) {
      const prevDateObj = new Date(sortedDates[i]);
      const diffTime = Math.abs(checkDateObj.getTime() - prevDateObj.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streak++;
        checkDateObj = prevDateObj;
      } else if (diffDays > 1) {
        break; // streak is broken
      }
    }
    return streak;
  };

  const calculateAverageMoodScore = () => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, curr) => acc + curr.mood_score, 0);
    return parseFloat((sum / entries.length).toFixed(1));
  };

  const getMoodString = (avg: number) => {
    if (avg >= 4.5) return "Luar Biasa Baik (Happy/Productive) 🤩";
    if (avg >= 3.5) return "Cukup Sehat & Seimbang (Calm) 🌱";
    if (avg >= 2.5) return "Sedang & Fluktuatif (Biasa Saja) 😐";
    return "Butuh Perhatian Lebih (Stres/Sad) 🥺";
  };

  const calculateTotalHabitCompletionRate = () => {
    let total = 0;
    let done = 0;
    entries.forEach((e) => {
      e.habits_tracked.forEach((h) => {
        total++;
        if (h.status.toLowerCase() === "done" || h.status === "Done") {
          done++;
        }
      });
    });
    return total > 0 ? Math.round((done / total) * 100) : 0;
  };

  // Render original routing views based on currentView
  if (currentView === "landing") {
    return (
      <LandingPage
        onGetStarted={() => setCurrentView("dashboard")}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
      />
    );
  }

  // Core Dashboard View
  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#080C14] text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-150 overflow-x-hidden relative transition-colors duration-300" id="vibehabit-app">
      {/* Background soft lavender & amber glowing layout bubbles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[10%] right-[-10%] w-[50%] h-[50%] bg-indigo-100/40 dark:bg-indigo-950/20 rounded-full blur-[140px] transition-all duration-300"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[55%] h-[55%] bg-amber-100/30 dark:bg-amber-950/10 rounded-full blur-[130px] transition-all duration-300"></div>
      </div>

      {/* Symmetrical dynamic toast notification alerts helper */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-750 dark:bg-[#121824] dark:border-slate-800 text-white rounded-2xl px-5 py-3.5 shadow-xl flex items-center gap-2.5 animate-bounce" id="pop-notification">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold">{showNotification}</span>
        </div>
      )}

      {/* Styled Dashboard Navigation Header */}
      <header className="bg-white/80 dark:bg-[#080C14]/80 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-850 fixed top-0 left-0 right-0 z-50 shadow-xs transition-colors duration-300" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-650 rounded-2xl flex items-center justify-center text-white font-display font-black text-lg shadow-sm">
              DH
            </div>
            <div>
                          <h1 className="font-display font-extrabold text-slate-900 dark:text-white tracking-tight text-xl flex items-center gap-1.5">
                            DailyHabit <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                          </h1>
                          <p className="text-slate-550 dark:text-slate-400 text-[10px] tracking-wider uppercase font-bold">Mindful Atomic Habits & Mood Logs</p>
                        </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {/* Dark & Light Theme Switcher */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2.5 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 rounded-xl text-slate-600 dark:text-amber-400 hover:bg-slate-50 dark:hover:bg-[#151c2c] transition duration-150 cursor-pointer outline-none shadow-sm"
              title={isDarkMode ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Local backup state reset controller */}
            <button
              onClick={resetAllState}
              title="Reset data ke setelan awal"
              className="p-2.5 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#151c2c] transition duration-150 cursor-pointer outline-none shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* CTA back to the original informational landing page */}
            <button
              onClick={() => setCurrentView("landing")}
              className="text-xs text-indigo-700 dark:text-indigo-400 bg-indigo-50/70 hover:bg-indigo-100/70 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/80 font-bold px-4 py-2.5 rounded-xl border border-indigo-100 dark:border-indigo-900/40 transition flex items-center gap-1.5 cursor-pointer shadow-sm select-none"
            >
              <Compass className="w-4 h-4" /> Halaman Awal
            </button>
          </div>
        </div>
      </header>

      {/* Main Core View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-44 sm:pt-28 md:pt-28 pb-8 relative z-10 animate-fade-in" id="main-content">
        
        {/* Dynamic Sandbox Welcome banner (No Firebase login requirement warning banner logic) */}
        <div className="bg-white dark:bg-[#121824] border border-slate-205/65 dark:border-slate-805 rounded-[24px] p-5 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs transition-colors duration-300" id="api-key-banner">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-300 rounded-xl border border-indigo-100/40 dark:border-indigo-900/40">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight">Daily Habit & Mood Tracker</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Membaca teks cerita harian Anda untuk melacak kebiasaan & suasana hati tanpa input manual berbelit-belit.</p>
            </div>
          </div>
          <div className="text-[10px] text-indigo-750 dark:text-indigo-400 bg-indigo-50 dark:bg-[#151c2c] border border-indigo-100/80 dark:border-slate-800 px-3.5 py-1.5 rounded-xl font-mono text-center md:text-right font-bold uppercase tracking-wider shadow-sm">
            Your daily records are stored securely & privately.
          </div>
        </div>

        {/* Tab Menus */}
        <div className="flex justify-center mb-8" id="navigation-tabs">
          <div className="bg-white dark:bg-[#121824] p-1.5 rounded-full border border-slate-200/85 dark:border-slate-805 flex items-center gap-1.5 shadow-sm">
            <button
              onClick={() => setActiveTab("daily-log")}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer select-none ${
                activeTab === "daily-log"
                  ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#151c2c]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              1. Daily Log
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer select-none ${
                activeTab === "analytics"
                  ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#151c2c]"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              2. Analytics Dashboard
            </button>
          </div>
        </div>

        {/* Dynamic Display workspace panels */}
        {activeTab === "daily-log" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in" id="daily-log-workspace">
            {/* Left Workspace Stream: Jurnal inputs and history stream flow card */}
            <div className="lg:col-span-2 space-y-6">
              <JournalInput
                onAddEntry={handleAddEntry}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />

              <div className="pt-2">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-650 dark:text-indigo-400" />
                    <h2 className="font-display font-bold text-slate-905 dark:text-white text-sm tracking-tight uppercase">Aliran Riwayat Jurnal Harian</h2>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 bg-white dark:bg-[#121824] border border-slate-200/90 dark:border-slate-800 rounded-lg text-slate-650 dark:text-slate-300 shadow-2xs">
                    {entries.length} Catatan Riwayat
                  </span>
                </div>

                <JournalHistoryList
                  entries={entries}
                  onDeleteEntry={handleDeleteEntry}
                />
              </div>
            </div>

            {/* Sidebar widgets container */}
            <div className="space-y-6" id="daily-log-sidebar">
              <HabitStats
                entries={entries}
                targetHabits={targetHabits}
                onAddHabit={handleAddTargetHabit}
                onRemoveHabit={handleRemoveTargetHabit}
              />

              {/* Motivational daily quotes bento decoration box */}
              <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 rounded-[32px] p-6 shadow-xs" id="coach-quote-box">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-950 dark:text-indigo-300">Daily Motivation</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-xs italic leading-relaxed font-semibold">
                  "Bukan apa yang kita lakukan sekali-kali yang membentuk hidup kita, melainkan apa yang kita lakukan secara konsisten. Kebiasaan kecil (atomic habit) yang Anda tuangkan dalam VibeHabit akan menggulung menjadi kenyamanan mental harian yang sehat."
                </p>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                  <span>DailyHabit Journal</span>
                  <span>v1.0</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in" id="analytics-workspace">
            {/* Bento Statistics HUD parameters info metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="bento-grid-overview">
              
              {/* Card 1: Streak */}
              <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 p-6 rounded-[24px] flex items-center gap-4 hover:shadow-sm transition duration-200 shadow-xs animate-fade-in">
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 text-yellow-500 border border-amber-200 dark:border-amber-900/40 rounded-2xl flex-shrink-0">
                  <Flame className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Metrik Konsistensi</span>
                  <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-xl tracking-tight mt-0.5">{calculateStreak()} Hari Beruntun</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">Selesaikan log cerita harian untuk menjaga rekor streak.</p>
                </div>
              </div>

              {/* Card 2: Average Mood */}
              <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 p-6 rounded-[24px] flex items-center gap-4 hover:shadow-sm transition duration-200 shadow-xs animate-fade-in">
                <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border border-indigo-150 dark:border-indigo-900/45 rounded-2xl flex-shrink-0">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Aura Mood Rata-rata</span>
                  <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-xl tracking-tight mt-0.5">{calculateAverageMoodScore()} / 5.0</h3>
                  <p className="text-slate-505 dark:text-slate-350 text-xs mt-0.5 leading-relaxed">{getMoodString(calculateAverageMoodScore())}</p>
                </div>
              </div>

              {/* Card 3: Completion Rate */}
              <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 p-6 rounded-[24px] flex items-center gap-4 hover:shadow-sm transition duration-200 shadow-xs animate-fade-in">
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/45 rounded-2xl flex-shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Kepatuhan Kebiasaan</span>
                  <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-xl tracking-tight mt-0.5">{calculateTotalHabitCompletionRate()}% Selesai</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">Rasio total target kebiasaan di semua catatan log harian.</p>
                </div>
              </div>
            </div>

            {/* Graphic analytical visualizations */}
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-indigo-650 dark:text-indigo-400" />
                <h2 className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight uppercase">Tren & Grafik Visual Harian</h2>
              </div>
              
              <DashboardCharts entries={entries} />
            </div>

            {/* Deep weekly intelligence recommendations summary view */}
            <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 rounded-[32px] p-6 sm:p-8 shadow-xs relative overflow-hidden transition-colors duration-300 font-sans" id="weekly-ai-analysis-widget">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100/20 dark:bg-indigo-950/20 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-50 dark:bg-[#151c2c] text-indigo-755 border border-indigo-100 dark:border-slate-800 rounded-2xl">
                    <Sparkles className="w-5 h-5 animate-pulse text-indigo-650 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white text-base tracking-tight">Insight Jurnal & Kebiasaan Harian</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Sistem akan membantu membaca pola aktivitas, mood, dan konsistensi kebiasaan Anda selama 7 hari terakhir.</p>
                  </div>
                </div>

                <button
                  onClick={handleGetWeeklyAnalysis}
                  disabled={isAnalyzingWeekly || entries.length === 0}
                  className={`px-5 py-3 rounded-full text-xs font-bold tracking-wide flex items-center justify-center gap-2 select-none cursor-pointer transition active:scale-95 duration-150 outline-none ${
                    isAnalyzingWeekly 
                      ? "bg-slate-150 text-slate-400 dark:bg-slate-900 dark:text-slate-600 border border-slate-200 dark:border-transparent cursor-not-allowed"
                      : entries.length === 0 
                      ? "bg-slate-100 text-slate-350 dark:bg-[#1a2235] dark:text-slate-550 border border-slate-200 dark:border-transparent cursor-not-allowed"
                      : "bg-indigo-650 hover:bg-indigo-700 text-white shadow-xs"
                  }`}
                >
                  {isAnalyzingWeekly ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Menganalisis...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Lihat Insight Mingguan
                    </>
                  )}
                </button>
              </div>

              {/* Weekly Analysis Result display panels */}
              {isAnalyzingWeekly ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-10 h-10 rounded-full border-4 border-t-indigo-650 border-r-indigo-100 border-indigo-50 dark:border-t-indigo-455 dark:border-r-indigo-950/20 animate-spin"></div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Menyinkronkan data dengan DailyHabit AI ...</p>
                  <p className="text-xs text-slate-500 dark:text-slate-450 max-w-sm">Membaca tren historis log jurnal, korelasi suasana hati harian, serta kepatuhan kebiasaan Anda minggu ini.</p>
                </div>
              ) : weeklyAnalysisError ? (
                <div className="mt-6 p-4 bg-rose-50 dark:bg-rose-955/20 border border-rose-100 dark:border-rose-900/40 rounded-2xl flex items-center gap-2.5 text-rose-650 dark:text-rose-400 text-xs text-left font-semibold">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{weeklyAnalysisError}</span>
                </div>
              ) : weeklyAnalysis ? (
                <div className="mt-6 space-y-6 animate-fade-in text-slate-800 dark:text-slate-100 text-sm text-left" id="analysis-result-box">
                  
                  {/* Summary */}
                  <div className="bg-[#FAF9F5]/70 dark:bg-[#151c2c]/40 border border-slate-200 dark:border-slate-800 p-4.5 rounded-2xl space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-700 dark:text-indigo-400 block font-mono">Rangkuman Tren Minggu Ini</span>
                    <p className="text-slate-750 dark:text-slate-300 italic leading-relaxed font-semibold">
                      "{weeklyAnalysis.weekly_summary}"
                    </p>
                  </div>

                  {/* Correlations lists */}
                  <div className="space-y-3">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-755 dark:text-indigo-400 block font-mono">Analisis Korelasi Mood & Kebiasaan</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-fade-in">
                      {weeklyAnalysis.key_correlations?.map((cor: string, idx: number) => (
                        <div key={idx} className="bg-white dark:bg-[#151c2c] p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 flex gap-2.5 items-start shadow-xs">
                          <span className="text-base flex-shrink-0">📌</span>
                          <span className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-bold">{cor}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actionable Advice & Coach Spark */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                    <div className="md:col-span-2 bg-[#FAF9F5] dark:bg-[#151c2c]/30 border border-slate-200/90 dark:border-slate-800 p-5 rounded-2xl space-y-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-mono">
                        🧭 Saran Tindakan Konkrit (Atomic Habit)
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed font-bold">
                        {weeklyAnalysis.actionable_advice}
                      </p>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-5 rounded-2xl flex flex-col justify-center items-center text-center space-y-1">
                      <span className="text-xl animate-bounce">✨</span>
                      <span className="text-[9px] uppercase font-mono tracking-widest text-amber-800 dark:text-amber-400 block font-bold">Coach Motivation</span>
                      <blockquote className="text-[11px] font-black text-amber-900 dark:text-amber-300 italic leading-relaxed py-1">
                        "{weeklyAnalysis.coach_spark}"
                      </blockquote>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-450 p-4">
                  <p className="text-xs italic">"Klik tombol di atas untuk melihat pola kebiasaan, perkembangan mood, dan aktivitas harian Anda selama satu minggu terakhir."</p>
                  {entries.length === 0 && (
                    <span className="text-[10px] text-rose-600 dark:text-rose-450 mt-1.5 font-bold">Harap isi log cerita harian Anda terlebih dahulu.</span>
                  )}
                </div>
              )}
            </div>

            {/* Bottom intelligence general advisory highlights */}
            <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-805 p-6 rounded-[32px] shadow-xs flex flex-col md:flex-row items-center gap-5 transition-colors duration-300">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-650 dark:text-indigo-400 flex items-center justify-center text-2xl border border-indigo-150 dark:border-indigo-900/60 flex-shrink-0">
                🤖
              </div>
              <div>
                <h5 className="text-indigo-750 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1 font-display">Daily Insight</h5>
                <p className="text-sm leading-relaxed text-slate-655 dark:text-slate-300 italic font-semibold">
                  {entries.length === 0 
                    ? '"Belum ada data visualisasi log harian Anda. Tuliskan log pertamamu pada tab Daily Log untuk memicu rekomendasi AI Coach!"'
                    : `\"Kerja bagus! Tercatat ${entries.length} log harian aktif dengan tingkat kepatuhan kebiasaan harian mencapai ${calculateTotalHabitCompletionRate()}%. Anda berada di jalur konsistensi yang ideal. Terus tuangkan cerita harianmu untuk menjaga kesehatan mental!\"`
                  }
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Symmetrical light/dark adapted footer */}
      <footer
        className="bg-white dark:bg-[#121824] border-t border-slate-200/90 dark:border-slate-850 mt-20 py-8 relative z-10 transition-colors duration-300"
        id="main-footer"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 dark:text-slate-400 text-xs transition-colors duration-300">
          
          <p>
            © 2026{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              DailyHabit
            </span>
            . All rights reserved.
          </p>

          <div className="flex items-center gap-2 font-mono">
            <span className="text-slate-600 dark:text-slate-300">
              Built by Muhammad Hasan Mudzakir 💻
            </span>

            <span className="text-slate-400 dark:text-slate-500">•</span>

            <span className="text-indigo-600 dark:text-indigo-300">
              #JuaraVibeCoding
            </span>
          </div>

        </div>
      </footer>
    </div>
  );
}
