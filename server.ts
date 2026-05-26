import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Ensure Gemini Client is initialized safely
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn(
        "WARNING: GEMINI_API_KEY is not defined in environment variables. Gemini calls will fail.",
      );
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // API endpoint for journal analyze
  app.post("/api/analyze", async (req, res) => {
    try {
      const { journalText, clientDate } = req.body;
      if (
        !journalText ||
        typeof journalText !== "string" ||
        journalText.trim().length === 0
      ) {
        return res
          .status(400)
          .json({ error: "Isi jurnal tidak boleh kosong." });
      }

      console.log(`Analyzing journal of length ${journalText.length}`);

      const ai = getAiClient();

      // We pass the today date to Gemini so it has the temporal context
      const todayDateStr = clientDate || new Date().toISOString().split("T")[0];

      const prompt = `Analisis teks jurnal/log harian berikut dari pengguna dalam Bahasa Indonesia untuk melacak kebiasaan mereka, keadaan mood mereka hari ini, peringkat skor mood, dan berikan masukan (feedback) singkat pendukung dalam 1 kalimat Bahasa Indonesia.

Teks Jurnal Pengguna:
"${journalText}"

Konteks Tanggal Hari Ini:
${todayDateStr}

Tugas Utama:
1. Ekstrak kebiasaan (habits) yang berhasil atau gagal dilakukan hari ini. Status harus 'Done' jika berhasil/dilakukan, atau 'Missed' jika gagal/tidak sempat/terlewatkan.
2. Analisis emosi/mood dominan pengguna hari ini (Pilihan mood wajib salah satu dari: Happy, Sad, Stres, Calm, Productive, Anxious).
3. Berikan 1 kalimat feedback/saran singkat yang suportif (AI Coach).

Format output HARUS selalu berupa objek JSON bersih sesuai dengan skema yang dideklarasikan. Jangan tambahkan teks pembuka atau penutup di luar JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "Anda adalah AI Mindset Coach penyemangat untuk aplikasi VibeHabit. Tugas Anda adalah membaca jurnal harian, mendeteksi kebiasaan (habits), menganalisis mood emosional hari ini, serta memberikan saran penyemangat yang suportif dalam 1 kalimat Bahasa Indonesia.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              date: {
                type: Type.STRING,
                description:
                  "Tanggal jurnal hari ini, gunakan format YYYY-MM-DD yang diberikan dalam konteks atau tanggal hari ini.",
              },
              daily_mood: {
                type: Type.STRING,
                description:
                  "Mood dominan hari ini. Harus persis bernilai salah satu dari: Happy, Stres, Sad, Calm, Productive, Anxious",
              },
              mood_score: {
                type: Type.INTEGER,
                description:
                  "Skor mood numerik dari 1 hingga 5 (1=Sangat Buruk, 5=Sangat Baik untuk visualisasi tren)",
              },
              habits_tracked: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    habit_name: {
                      type: Type.STRING,
                      description:
                        "Nama kebiasaan yang terdeteksi, contoh: Minum Air, Olahraga, Belajar, Membaca, Meditasi, Menyiram Tanaman, Tidur Cepat, dll. Gunakan judul kapital yang ringkas (2-3 kata).",
                    },
                    status: {
                      type: Type.STRING,
                      description:
                        "Pilih status kebiasaan secara tepat, persis 'Done' jika sukses/dilakukan, atau 'Missed' jika tidak terlaksana atau dilewati.",
                    },
                  },
                  required: ["habit_name", "status"],
                },
                description: "Habit list yang diekstrak dari teks jurnal.",
              },
              ai_coach_feedback: {
                type: Type.STRING,
                description:
                  "Tepat satu kalimat motivator atau saran suportif dari AI Coach berdasarkan kombinasi mood dan pencapaian kebiasaan hari ini.",
              },
            },
            required: [
              "date",
              "daily_mood",
              "mood_score",
              "habits_tracked",
              "ai_coach_feedback",
            ],
          },
        },
      });

      const textResponse = response.text;
      if (!textResponse) {
        throw new Error("Tidak ada respon dari model AI.");
      }

      console.log("Raw Response from Gemini:", textResponse);
      const parsedData = JSON.parse(textResponse.trim());

      return res.json(parsedData);
    } catch (error: any) {
      console.error("Error during journal analysis:", error);
      return res.status(500).json({
        error: "Gagal menganalisis log harian menggunakan AI.",
        details: error.message || error,
      });
    }
  });

  // API endpoint for weekly deep coach analysis
  app.post("/api/weekly-analysis", async (req, res) => {
    try {
      const { entries, targetHabits } = req.body;

      if (!entries || !Array.isArray(entries) || entries.length === 0) {
        return res.status(400).json({
          error: "Data entri jurnal kosong atau tidak valid untuk dianalisis.",
        });
      }

      console.log(`Analyzing weekly trends of ${entries.length} entries`);

      const ai = getAiClient();

      const prompt = `Lakukan analisis mendalam terhadap perkembangan kebiasaan dan tren mood suasana hati (mood score) pengguna berdasarkan data entri berikut. Berperanlah sebagai Psikolog Klinis sekaligus Mindset & Habits Coach profesional (seperti gaya tulisan James Clear di Atomic Habits). Gunakan Bahasa Indonesia yang penuh empati, taktis, analitis, dan menginspirasi.

Data Entri Historis Pengguna:
${JSON.stringify(entries, null, 2)}

Daftar Kebiasaan (Habits Target) Saat Ini:
${JSON.stringify(targetHabits || [], null, 2)}

Tugas Analisis:
1. Temukan korelasi atau pola tersembunyi antara Mood (Happy, Sad, Stres, Calm, Productive, Anxious) dengan pelaksanaan kebiasaan (terasa 'Done' atau 'Missed'). Misalnya: "Ketika Anda melakukan Olahraga, mood score Anda rata-rata naik." atau "Stres Anda terindikasi naik ketika melewatkan Meditasi."
2. Berikan rangkuman keseluruhan minggu ini: seberapa stabil mood pengguna, kebiasaan apa yang paling konsisten diikuti, dan mana yang paling sering terlewatkan.
3. Berikan saran perbaikan konkret yang sederhana dan terukur, misalnya tantangan kecil/micro-step untuk dipraktikkan mulai besok agar ritme hidup lebih terjaga.

Format output HARUS selalu berupa objek JSON bersih sesuai dengan skema yang dideklarasikan. Jangan tambahkan penjelasan pembuka atau penutup markdown di luar JSON itu sendiri.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "Anda adalah Psikolog Klinis dan Mindset Coach profesional berbahasa Indonesia. Tugas Anda adalah membaca tren 7 hari terakhir dari emosi dan kebiasaan pengguna, memberikan rangkuman korelasi taktis, serta merumuskan saran micro-step motivasional berbobot ala psikologi kebiasaan positif.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weekly_summary: {
                type: Type.STRING,
                description:
                  "Rangkuman singkat tren suasana hati dan kebiasaan pengguna minggu ini dalam 2 kalimat.",
              },
              key_correlations: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                },
                description:
                  "Daftar korelasi taktis yang ditemukan antar kebiasaan dan dampaknya ke suasana hati (2-3 korelasi nyata/kemungkinan korelasi).",
              },
              actionable_advice: {
                type: Type.STRING,
                description:
                  "Saran tindakan konkret berskala mikro-kebiasaan yang realistis dan ramah pengguna untuk dipraktikkan minggu depan.",
              },
              coach_spark: {
                type: Type.STRING,
                description:
                  "Satu kalimat penutup penuh energi emosional/psikologis yang sangat berkesan dan menggerakkan hati.",
              },
            },
            required: [
              "weekly_summary",
              "key_correlations",
              "actionable_advice",
              "coach_spark",
            ],
          },
        },
      });

      const textResponse = response.text;
      if (!textResponse) {
        throw new Error("Tidak ada respon dari model AI.");
      }

      console.log("Raw Weekly Response from Gemini:", textResponse);
      const parsedData = JSON.parse(textResponse.trim());

      return res.json(parsedData);
    } catch (error: any) {
      console.error("Error during weekly analysis:", error);
      return res.status(500).json({
        error: "Gagal membuat Analisis AI Mendalam.",
        details: error.message || error,
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
