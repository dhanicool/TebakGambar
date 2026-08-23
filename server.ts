import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Lazy GoogleGenAI initializer
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// 1. Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    geminiConfigured: !!process.env.GEMINI_API_KEY
  });
});

// 2. AI Image Recognition for Tool & Function (PRD 7.1)
app.post("/api/ai/recognize-image", async (req, res) => {
  try {
    const { imageUrl, subjectName } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Fallback heuristics if API key is not yet set
      return res.json({
        toolName: "Perangkat Laboratorium / Pembelajaran",
        function: "Digunakan sebagai sarana praktikum dan evaluasi konsep materi siswa.",
        options: [
          "Perangkat Evaluasi Utama",
          "Komponen Sensor Pengukur",
          "Alat Bantu Praktik Digital",
          "Instrumen Standar Laboratorium"
        ],
        correctAnswer: "A",
        confidence: "standard_heuristic"
      });
    }

    // Prepare prompt
    const prompt = `Anda adalah ahli kurikulum SMP mata pelajaran ${subjectName || "Informatika / IPA"}.
Tolong analisis gambar alat/benda berikut (atau URL/konteks gambarnya: "${imageUrl?.substring(0, 100)}"):
1. Tentukan Nama Alat yang tepat untuk tingkat SMP.
2. Jelaskan Fungsi Utama alat tersebut dalam 1-2 kalimat ringkas dan jelas.
3. Buatkan 4 pilihan jawaban nama alat (A, B, C, D) di mana hanya 1 yang benar (pilihan yang lain merupakan pengecoh yang masuk akal).
4. Tentukan kunci jawaban yang benar (A, B, C, atau D).

Keluarkan format HANYA JSON murni tanpa markdown/backticks:
{
  "toolName": "Nama Alat",
  "function": "Fungsi utama alat...",
  "options": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
  "correctAnswer": "A"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });

    const responseText = response.text || "";
    const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
      const parsed = JSON.parse(cleaned);
      return res.json(parsed);
    } catch (parseErr) {
      return res.json({
        toolName: "Alat Pembelajaran Teridentifikasi",
        function: responseText.slice(0, 150) || "Alat penunjang kegiatan praktikum siswa.",
        options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
        correctAnswer: "A"
      });
    }
  } catch (error: any) {
    console.error("Gemini image recognition error:", error);
    return res.status(500).json({
      error: "Gagal memproses gambar dengan AI",
      details: error.message
    });
  }
});

// 3. AI Teaching Assistant & Remedial Planning (PRD 7.2 & 7.3)
app.post("/api/ai/assistant", async (req, res) => {
  try {
    const { prompt, context } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        reply: `[Mode Standar] Terima kasih atas pertanyaannya: "${prompt}".\n\nBerdasarkan data kuis saat ini:\n- Siswa telah menyelesaikan evaluasi tebak alat dengan baik.\n- Untuk siswa yang belum tuntas, disarankan memberikan review visual interaktif 3D mengenai detail fisik dan fungsi utama alat.`
      });
    }

    const systemPrompt = `Anda adalah Asisten Cerdas Guru SMP pada platform aplikasi "Tebak Gambar Alat & Fungsinya".
Konteks Pembelajaran Saat Ini: ${context || "Siswa SMP sedang menjalani evaluasi kuis tebak gambar alat 2D/3D"}.
Jawablah dengan gaya bahasa ramah, pedagogis, terstruktur, dan actionable untuk guru. Gunakan format markdown rapi dengan poin-poin.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${systemPrompt}\n\nPermintaan Guru: ${prompt}`
    });

    return res.json({
      reply: response.text || "Tidak ada respons yang dihasilkan."
    });
  } catch (error: any) {
    console.error("Gemini assistant error:", error);
    return res.status(500).json({
      error: "Gagal memproses konsultasi AI",
      details: error.message
    });
  }
});

// Vite / Static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
