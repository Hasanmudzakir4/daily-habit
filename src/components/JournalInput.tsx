import React, { useState, useEffect, useRef } from "react";
import { BookOpen, Sparkles, Send, HelpCircle, Calendar, RefreshCw, Mic, MicOff } from "lucide-react";
import { JournalEntry } from "../types";

interface JournalInputProps {
  onAddEntry: (entry: JournalEntry) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

const TEMPLATE_SUGGESTIONS = [
  "Hari ini gue berhasil minum air 2 liter dan meditasi pagi 15 menit, suasana hati tenang sekali tapi rada cemas dikit soal kerjaan esok.",
  "Sangat produktif hari ini! Sukses olahraga lari sore 5 km, tuntas belajar coding React, tapi merasa stres karena tidur kemalaman semalam.",
  "Aduh hari ini agak sedih karena rencana diet gagal gara-gara makan junk food siang tadi, dan mager olahraga padahal pengen banget.",
  "Hari yang tenang. Bangun pagi segar, bisa menyiram tanaman dan meditasi, badan bugar sekali dan mood bener-bener happy.",
];

export const JournalInput: React.FC<JournalInputProps> = ({
  onAddEntry,
  isLoading,
  setIsLoading,
}) => {
  const [journalText, setJournalText] = useState("");
  const [logDate, setLogDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Voice Input States
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // States for dynamic loading tips to keep the user engaged
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingSteps = [
    "Membaca seksama narasi jurnal harianmu...",
    "Menghubungkan ke AI Specialist Mindset Coach...",
    "Mengekstrak kebiasaan (habits) yang berhasil atau telat dilakukan...",
    "Menganalisis getaran emosi harian dan mood-score...",
    "Menyusun wejangan suportif khusus untukmu hari ini..."
  ];

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg("Mic / voice input tidak didukung di browser ini. Disarankan menggunakan Google Chrome.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      setErrorMsg(null);
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = "id-ID";
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          const resultsLength = event.results.length;
          let newText = "";
          for (let i = event.resultIndex; i < resultsLength; i++) {
            if (event.results[i].isFinal) {
              newText += event.results[i][0].transcript + " ";
            }
          }
          if (newText) {
            setJournalText((prev) => (prev ? prev.trim() + " " + newText.trim() : newText.trim()));
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          if (event.error === "not-allowed") {
            setErrorMsg("Izin mikrofon ditolak. Periksa pengaturan izin browser Anda.");
          } else if (event.error !== "no-speech") {
            setErrorMsg(`Kesalahan mic: ${event.error}`);
          }
          setIsListening(false);
          if (recognitionRef.current) {
            recognitionRef.current.stop();
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err: any) {
        console.error(err);
        setErrorMsg("Gagal menginisialisasi mikrofon.");
        setIsListening(false);
      }
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 1600);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalText.trim()) {
      setErrorMsg("Harap masukkan cerita jurnal harianmu terlebih dahulu.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journalText: journalText.trim(),
          clientDate: logDate,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Gagal menghubungi engine analisa AI.");
      }

      const analyzedJson = await response.json();
      
      // Construct final journal object
      const newEntry: JournalEntry = {
        id: `entry_${Date.now()}`,
        date: analyzedJson.date || logDate,
        journal_text: journalText,
        daily_mood: analyzedJson.daily_mood || "Calm",
        mood_score: analyzedJson.mood_score || 3,
        habits_tracked: analyzedJson.habits_tracked || [],
        ai_coach_feedback: analyzedJson.ai_coach_feedback || "Kerja bagus untuk hari ini! Terus jaga kesehatan dan mentalmu.",
        createdAt: new Date().toISOString(),
      };

      onAddEntry(newEntry);
      setJournalText("");
      // Reset date to today's date
      setLogDate(new Date().toISOString().split("T")[0]);
    } catch (err: any) {
      console.error("Analysis Error:", err);
      setErrorMsg(err.message || "Terjadi kesalahan saat meluncurkan AI Coach. Pastikan kunci API sudah benar diatur.");
    } finally {
      setIsLoading(false);
    }
  };

  const applySuggestion = (text: string) => {
    setJournalText(text);
    setErrorMsg(null);
  };

  return (
    <div className="bg-white dark:bg-[#121824] border border-slate-200/80 dark:border-slate-805 rounded-[32px] p-6 shadow-sm text-slate-800 dark:text-slate-100 transition-colors duration-250" id="journal-input-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/60 rounded-xl">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg tracking-tight">Tulis Jurnal Harianmu</h2>
          <p className="text-slate-500 dark:text-slate-405 text-xs mt-0.5">Bagikan cerita harianmu untuk membantu memantau perkembangan kebiasaan setiap hari.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-4" id="loading-container">
          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-indigo-100 dark:border-indigo-950 border-t-indigo-650 rounded-full animate-spin"></div>
            <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400 absolute animate-pulse" />
          </div>
          <p className="text-indigo-950 dark:text-indigo-300 font-display font-semibold text-center text-sm mt-3 transition-all duration-300">
            {loadingSteps[loadingStep]}
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Mohon tunggu sekitar 3-8 detik, AI sedang bekerja...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" id="journal-form">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 flex flex-col">
              <label htmlFor="logDate" className="text-xs font-bold text-slate-550 dark:text-slate-400 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-650 dark:text-indigo-400" /> Tanggal Log
              </label>
              <input
                type="date"
                id="logDate"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="bg-[#FCFBF9] dark:bg-[#151c2c] border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-150 focus:border-indigo-650 transition duration-150"
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="flex items-end justify-end">
              <button
                type="button"
                onClick={() => applySuggestion(TEMPLATE_SUGGESTIONS[Math.floor(Math.random() * TEMPLATE_SUGGESTIONS.length)])}
                className="w-full text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-[#20160b] dark:border-amber-900/40 dark:text-amber-400 outline-none rounded-xl px-3 py-2.5 flex items-center justify-center gap-2 border border-amber-200/60 transition cursor-pointer select-none"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" /> Berikan Teks Contoh
              </button>
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
              <label htmlFor="journalText" className="text-xs font-bold text-slate-550 dark:text-slate-400">
                Ceritakan kejadian, kepatuhan kebiasaan (habit), atau perasaanmu hari ini:
              </label>
              
              <button
                type="button"
                onClick={toggleListening}
                className={`flex items-center justify-center gap-1.5 text-xs py-1.5 px-3.5 rounded-full border transition duration-150 cursor-pointer select-none ${
                  isListening
                    ? "bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400 animate-pulse font-bold"
                    : "bg-indigo-50 dark:bg-indigo-950/25 border-indigo-150 dark:border-indigo-900 text-indigo-750 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/60"
                }`}
                title={isListening ? "Klik untuk menghentikan rekam suara" : "Klik untuk mulai menulis dengan suara"}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Stop Rekam</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>Input dengan Suara</span>
                  </>
                )}
              </button>
            </div>
            
            {isListening && (
              <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-xl px-4 py-2 mt-1 mb-2 text-xs text-rose-750 dark:text-rose-405 flex items-center gap-2 animate-pulse font-mono">
                <span className="w-2 h-2 rounded-full bg-rose-600 dark:bg-rose-450"></span>
                Sistem sedang mendengarkan ucapan Anda dalam bahasa Indonesia... Silakan bicara.
              </div>
            )}

            <textarea
              id="journalText"
              rows={4}
              value={journalText}
              onChange={(e) => {
                setJournalText(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder='Contoh: "Hari ini luar biasa produktif! Hubungan kerja jalan lancar, sempat minum air putih minimal 2 liter dan meditasi sore 10 menit, tapi sayangnya lewat jadwal olahraga gara-gara antrian kerjaan baru."'
              className="w-full bg-[#FCFBF9] dark:bg-[#151c2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#151c2c] focus:outline-none focus:ring-2 focus:ring-indigo-150 focus:border-indigo-650 transition duration-150 resize-y"
            ></textarea>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 rounded-xl p-3.5 text-xs text-rose-700 dark:text-rose-400 font-semibold" id="input-error">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Quick suggestions pill list */}
          <div>
            <span className="text-xs font-bold text-slate-550 dark:text-slate-400 block mb-2">Ide template cepat (pilih untuk memasukkan):</span>
            <div className="flex flex-col gap-2">
              {TEMPLATE_SUGGESTIONS.slice(0, 3).map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => applySuggestion(suggestion)}
                  className="text-left text-xs text-slate-650 dark:text-slate-300 bg-[#FCFBF9] dark:bg-[#151c2c] hover:bg-slate-50 dark:hover:bg-[#1a2233] py-2 px-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 transition duration-155 truncate cursor-pointer"
                >
                  💡 "{suggestion}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-650 to-indigo-550 hover:opacity-95 text-white font-bold text-xs rounded-xl px-6 py-3 flex items-center gap-2 shadow-sm shadow-indigo-150 active:scale-98 transition duration-150 cursor-pointer"
            >
              Track My Habits <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
