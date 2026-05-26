import React from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { JournalEntry } from "../types";

interface DashboardChartsProps {
  entries: JournalEntry[];
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ entries }) => {
  // 1. Prepare data for Mood Chart (last 7 entries in chronological order)
  const sortedEntries = [...entries]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7);

  const moodChartData = sortedEntries.map((entry) => {
    // Format date beautifully (e.g. DD/MM)
    const dateObj = new Date(entry.date);
    const formattedDate = isNaN(dateObj.getTime())
      ? entry.date
      : `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

    return {
      date: formattedDate,
      "Skor Mood": entry.mood_score,
      Mood: entry.daily_mood,
    };
  });

  // 2. Prepare data for Habits Completion Rate Chart
  const habitCompletionData = sortedEntries.map((entry) => {
    const totalHabits = entry.habits_tracked.length;
    const completedHabits = entry.habits_tracked.filter(
      (h) => h.status === "Done"
    ).length;

    const rate = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

    const dateObj = new Date(entry.date);
    const formattedDate = isNaN(dateObj.getTime())
      ? entry.date
      : `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

    return {
      date: formattedDate,
      "Tingkat Kepatuhan (%)": rate,
      "Selesai": completedHabits,
      "Terlewat": totalHabits - completedHabits,
    };
  });

  // Translate mood label into Indonesian friendly titles
  const getMoodEmojiAndLabel = (mood: string) => {
    switch (mood) {
      case "Happy":
        return "🟢 Happy";
      case "Stres":
        return "🔴 Stres";
      case "Sad":
        return "🔵 Sad";
      case "Calm":
        return "🟣 Calm";
      case "Productive":
        return "🟡 Productive";
      case "Anxious":
        return "🟠 Anxious";
      default:
        return mood;
    }
  };

  // Custom Tooltip for Mood
  const CustomMoodTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-slate-800 p-3 rounded-xl shadow-md text-slate-800 dark:text-slate-200 font-sans text-xs">
          <p className="font-bold text-slate-500 dark:text-slate-400">Tanggal: {data.date}</p>
          <p className="text-indigo-650 dark:text-indigo-400 font-bold mt-1">Skor Mood: {data["Skor Mood"]} / 5</p>
          <p className="text-amber-600 dark:text-amber-400 font-medium mt-0.5">Kondisi: {getMoodEmojiAndLabel(data.Mood)}</p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Habits
  const CustomHabitTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-slate-800 p-3 rounded-xl shadow-md text-slate-800 dark:text-slate-200 font-sans text-xs">
          <p className="font-bold text-slate-500 dark:text-slate-400">Tanggal: {data.date}</p>
          <p className="text-emerald-650 dark:text-emerald-450 font-bold mt-1">Kepatuhan: {data["Tingkat Kepatuhan (%)"]}%</p>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5">({data["Selesai"]} Berhasil, {data["Terlewat"]} Terlewat)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="dashboard-charts-container">
      {/* Mood Line Chart */}
      <div className="bg-white dark:bg-[#121824] border border-slate-200/80 dark:border-slate-805 p-6 rounded-[32px] shadow-sm text-slate-800 dark:text-slate-100 transition-colors duration-250" id="mood-chart-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight">Tren Mood Mingguan</h3>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">Perkembangan fluktuasi skor mood kamu dalam 7 hari terakhir.</p>
          </div>
          <span className="text-[10px] font-mono font-bold py-1 px-2.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400 rounded-lg">Mood Score (1-5)</span>
        </div>

        <div className="h-[260px] w-full" id="mood-chart">
          {moodChartData.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-550 text-xs">
              <p className="font-semibold">Belum ada data visualisasi mood.</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Tulis jurnal harianmu di atas untuk memulai!</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.12)" />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontWeight="bold"
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  domain={[1, 5]} 
                  tickCount={5} 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontWeight="bold"
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip content={<CustomMoodTooltip />} />
                <Line
                  type="monotone"
                  dataKey="Skor Mood"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: "#4f46e5", strokeWidth: 2, fill: "#ffffff" }}
                  activeDot={{ r: 6, fill: "#f59e0b" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Habits Completion Bar Chart */}
      <div className="bg-white dark:bg-[#121824] border border-slate-200/80 dark:border-slate-805 p-6 rounded-[32px] shadow-sm text-slate-800 dark:text-slate-100 transition-colors duration-250" id="habit-chart-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight">Rasio Penyelesaian Kebiasaan</h3>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed">Persentase keberhasilan kebiasaan (Done) per hari.</p>
          </div>
          <span className="text-[10px] font-mono font-bold py-1 px-2.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400 rounded-lg">Target Kepatuhan</span>
        </div>

        <div className="h-[260px] w-full" id="habit-chart">
          {habitCompletionData.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-550 text-xs">
              <p className="font-semibold">Belum ada data kepatuhan kebiasaan.</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Sebutkan kebiasaanmu di jurnal harian!</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={habitCompletionData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.12)" />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontWeight="bold"
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  domain={[0, 100]} 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontWeight="bold"
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip content={<CustomHabitTooltip />} />
                <Bar 
                  dataKey="Tingkat Kepatuhan (%)" 
                  fill="#4f46e5" 
                  radius={[6, 6, 0, 0]} 
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
