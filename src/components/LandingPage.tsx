import React from "react";
import { Sparkles, ArrowRight, Heart, Activity, Flame, Shield, Compass, BookOpen, Star, Sun, Moon } from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, isDarkMode, onToggleTheme }) => {
  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#080C14] text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-100 overflow-x-hidden relative transition-colors duration-300" id="landing-page">
      {/* Soft background glow accents */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-amber-250/10 dark:bg-amber-500/5 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[10%] right-[-14%] w-[50%] h-[50%] bg-indigo-200/20 dark:bg-indigo-500/5 rounded-full blur-[160px]"></div>
        <div className="absolute top-[30%] right-[10%] w-[35%] h-[35%] bg-emerald-100/30 dark:bg-emerald-500/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Landing Header - Fixed to match user requested fixed layout and design system behavior */}
      <header className="bg-white/80 dark:bg-[#080C14]/80 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-850 fixed top-0 left-0 right-0 z-50 shadow-xs transition-colors duration-300" id="landing-header">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-650 rounded-2xl flex items-center justify-center text-white font-display font-black text-lg shadow-md shadow-indigo-150">
              DH
            </div>
            <div>
              <h1 className="font-display font-extrabold text-slate-900 dark:text-white tracking-tight text-xl flex items-center gap-1.5">
                DailyHabit <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
              </h1>
              <p className="text-slate-550 dark:text-slate-400 text-[10px] tracking-wider uppercase font-bold">Mindful Atomic Habits & Mood Logs</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Switcher Button */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl border border-slate-205 dark:border-slate-805 bg-white dark:bg-[#121824] hover:bg-slate-50 dark:hover:bg-[#1a2233] text-slate-650 dark:text-slate-300 transition duration-150 cursor-pointer"
              title={isDarkMode ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <button
              onClick={onGetStarted}
              className="text-xs font-bold px-5 py-2.5 rounded-full bg-slate-900 dark:bg-indigo-650 text-white hover:bg-slate-800 dark:hover:bg-indigo-700 transition cursor-pointer shadow-sm active:scale-98"
            >
              Mulai Sekarang
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 pt-32 sm:pt-36 pb-20 text-center relative z-10">
        {/* Sparkly Premium tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-805 dark:text-indigo-300 rounded-full text-[10px] font-bold tracking-wider uppercase mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5 animate-spin" /> Bangun Kebiasaan Baik Setiap Hari
        </div>

        {/* Hero title */}
        <h2 className="font-display font-black text-slate-900 dark:text-white text-3xl sm:text-5xl lg:text-3xl tracking-tight leading-[1.12] mb-6">
          Bangun Kebiasaan Positif, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-600 to-amber-500">
            Tenangkan Pikiran Anda.
          </span>
        </h2>

        {/* Hero description */}
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-10">
        Ubah hidup Anda dengan metode <strong>Log Harian Ringkas</strong>. 
Cukup tuliskan cerita aktivitas harian Anda, lalu sistem akan membantu memantau suasana hati dan konsistensi habit Anda secara praktis dan otomatis.
        </p>

        {/* Hero CTA block */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-650 to-indigo-550 hover:opacity-95 text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 shadow-lg shadow-indigo-150 active:scale-98 transition duration-150 cursor-pointer"
          >
            Mulai Perjalanan Anda <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Deep Feature Showcase / Cards Bento Grid */}
      <section className="max-w-5xl mx-auto px-6 py-10 relative z-10">
        <div className="text-center space-y-2 mb-12">
          <h3 className="font-display font-extrabold text-slate-950 dark:text-white text-2xl tracking-tight">
            Dipandu dengan Fitur Modern & Intuitif
          </h3>

          <p className="text-slate-500 dark:text-slate-400 text-xs max-w-md mx-auto">
            Dirancang untuk menghadirkan pengalaman pencatatan harian yang nyaman, praktis, dan mudah digunakan tanpa ribet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="features">
          {/* Feature 1 */}
         <div className="bg-white dark:bg-[#121824] border border-slate-200/60 dark:border-slate-805 p-6.5 rounded-[28px] shadow-sm hover:shadow-md transition duration-200 space-y-4">
          <div className="w-11 h-11 rounded-1.5xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-650 dark:text-indigo-400">
            <Compass className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">
              Tracking Habit yang Lebih Mudah
            </h4>

            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              Catat aktivitas harian dengan cara yang sederhana dan nyaman, 
              sehingga Anda bisa lebih fokus membangun kebiasaan positif setiap hari.
            </p>
          </div>
        </div>

          {/* Feature 2 */}
          <div className="bg-white dark:bg-[#121824] border border-slate-200/60 dark:border-slate-805 p-6.5 rounded-[28px] shadow-sm hover:shadow-md transition duration-200 space-y-4">
            <div className="w-11 h-11 rounded-1.5xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900 flex items-center justify-center text-amber-600">
              <Heart className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">Deteksi Getaran Emosi</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                Mengekstrak getaran aura dan memberi penilaian skor suasana hati harian (1-5) dari bahagia, tenang, cemas, hingga stres berat.
              </p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="bg-white dark:bg-[#121824] border border-slate-200/60 dark:border-slate-805 p-6.5 rounded-[28px] shadow-sm hover:shadow-md transition duration-200 space-y-4">
            <div className="w-11 h-11 rounded-1.5xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 flex items-center justify-center text-emerald-650 dark:text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">
                Insight Harian yang Inspiratif
              </h4>

              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                Dapatkan rangkuman aktivitas harian yang membantu Anda tetap termotivasi dan lebih konsisten menjalani kebiasaan positif.
              </p>
            </div>
          </div>

          {/* Feature 4 */}
          <div className="bg-white dark:bg-[#121824] border border-slate-200/60 dark:border-slate-805 p-6.5 rounded-[28px] shadow-sm hover:shadow-md transition duration-200 space-y-4">
            <div className="w-11 h-11 rounded-1.5xl bg-violet-50 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900 flex items-center justify-center text-violet-650 dark:text-violet-400">
              <Activity className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">Grafik Visual Tren</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                Visualisasikan dinamika mood harian, korelasi habit, dan tren historis dalam chart interaktif modern yang memanjakan mata.
              </p>
            </div>
          </div>

          {/* Feature 5 */}
          <div className="bg-white dark:bg-[#121824] border border-slate-200/60 dark:border-slate-805 p-6.5 rounded-[28px] shadow-sm hover:shadow-md transition duration-200 space-y-4">
            <div className="w-11 h-11 rounded-1.5xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900 flex items-center justify-center text-cyan-650 dark:text-cyan-400">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">Rekor Streak Harian</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                Rayakan pencapaian rekor konsistensi menulis harian tanpa putus untuk membentuk disiplin diri yang kokoh secara bertahap.
              </p>
            </div>
          </div>

          {/* Feature 6 */}
          <div className="bg-white dark:bg-[#121824] border border-slate-200/60 dark:border-slate-805 p-6.5 rounded-[28px] shadow-sm hover:shadow-md transition duration-200 space-y-4">
            <div className="w-11 h-11 rounded-1.5xl bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900 flex items-center justify-center text-rose-650 dark:text-rose-400">
              <Shield className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">Privasi Mandiri & Lokal</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                Semua catatan jurnal disimpan secara mandiri dan aman di penyimpanan lokal (local storage) browser Anda. Privasi tertutup penuh hanya untuk Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials or Quotes */}
      <section className="max-w-4xl mx-auto px-6 py-12 text-center relative z-10">
        <div className="bg-white dark:bg-[#121824] border border-slate-200/90 dark:border-slate-805 rounded-[32px] p-8 md:p-12 shadow-sm relative">
          <div className="text-4xl text-slate-300 dark:text-slate-700 font-serif absolute top-4 left-6">“</div>
          <p className="text-slate-700 dark:text-slate-300 italic text-sm md:text-base leading-relaxed relative z-10 mb-4">
          "Sejak menggunakan DailyHabit, mencatat aktivitas harian terasa jauh lebih praktis dan menyenangkan. Saya jadi lebih sadar dengan kebiasaan sehari-hari dan lebih termotivasi untuk tetap konsisten."
          </p>
          <div className="flex items-center justify-center gap-2">
            <div className="flex text-amber-500">
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-300">— Pengguna Daily Habit</span>
          </div>
        </div>
      </section>

      {/* Decorative clean footer */}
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
};
