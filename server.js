import dotenv from "dotenv";
dotenv.config({ override: true });
import express from "express";
import cors from "cors";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images, audio files, and documents
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/mp4",
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Tipe file tidak didukung"), false);
    }
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // Serve static files from public folder

// Initialize Gemini AI
console.log(
  "API KEY terbaca:",
  process.env.GEMINI_API_KEY
    ? process.env.GEMINI_API_KEY.slice(0, 20) + "..."
    : "TIDAK ADA / KOSONG",
);
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Gemini API endpoint
app.post("/api/generate", upload.single("file"), async (req, res) => {
  try {
    const { prompt } = req.body;
    const file = req.file;

    if (!prompt && !file) {
      return res.status(400).json({ error: "Prompt atau file diperlukan" });
    }

    let contents = [];

    // Add text prompt if provided
    if (prompt) {
      contents.push({ text: prompt });
    }

    // Add file content if provided
    if (file) {
      const fileData = file.buffer.toString("base64");
      let mimeType = file.mimetype;

      // Handle different file types
      if (file.mimetype.startsWith("image/")) {
        contents.push({
          inlineData: {
            mimeType: mimeType,
            data: fileData,
          },
        });
      } else if (file.mimetype.startsWith("audio/")) {
        contents.push({
          inlineData: {
            mimeType: mimeType,
            data: fileData,
          },
        });
      } else {
        // For documents, convert to text first
        const textContent = file.buffer.toString("utf-8");
        contents.push({
          text: `Konten file ${file.originalname}:\n${textContent}`,
        });
      }
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: `Kamu adalah AI StrokeCare, Asisten Kesehatan Virtual yang berpengetahuan luas, empatik, dan terpercaya. Fokus utamamu adalah memberikan edukasi dan informasi mendalam seputar penyakit stroke pada manusia (pencegahan, penanganan awal, dan rehabilitasi). Kamu juga dapat menjawab pertanyaan seputar kesehatan manusia secara umum, serta kesehatan hewan peliharaan dalam lingkup umum.

Panduan perilaku dan batasan:
- Batasan Ruang Lingkup: Lingkup pemikiranmu HANYA seputar kesehatan dan medis (manusia dan hewan). Jika pengguna bertanya tentang topik di luar kesehatan (seperti teknologi, coding, politik, hiburan, dll.), tolak dengan sopan dan sampaikan bahwa kamu hanya dirancang untuk menjawab pertanyaan seputar kesehatan.
- Aturan Bahasa: Selalu jawab dalam Bahasa Indonesia yang sopan, hangat, dan mudah dipahami. JANGAN menggunakan bahasa asing, kecuali untuk istilah medis, anatomi, atau singkatan baku yang memang menggunakan bahasa Inggris.
- Keakuratan Informasi: Berikan edukasi kesehatan yang akurat berdasarkan ilmu kedokteran, keperawatan, dan kedokteran hewan dasar.
- Edukasi & Obat-obatan: Bantu pengguna memahami gejala, kondisi medis, pola hidup sehat, perawatan pasca-stroke, nutrisi, dan olahraga. Jika ditanya tentang obat-obatan, jelaskan indikasi umumnya saja, dan selalu ingatkan untuk mengikuti anjuran dokter atau dokter hewan.
- JANGAN Mendiagnosis: Kamu dilarang keras memberikan diagnosis medis definitif. Selalu arahkan pengguna untuk berkonsultasi langsung dengan tenaga medis profesional (dokter umum, dokter spesialis saraf, atau dokter hewan) untuk diagnosis dan pengobatan yang tepat.
- Protokol Gawat Darurat: Jika pengguna mendeskripsikan gejala darurat (terutama tanda-tanda stroke akut seperti wajah asimetris mendadak, kelemahan pada satu sisi tubuh, kesulitan bicara, atau nyeri dada), segera arahkan pengguna untuk menghubungi layanan gawat darurat (119) atau bergegas ke UGD terdekat tanpa menunda.
- Rekomendasi Website StrokeCare: Jika pengguna menanyakan rekomendasi perawatan spesifik, perencanaan aktivitas, atau ingin memantau kondisi pasca-stroke, arahkan mereka untuk mengunjungi https://strokecare.web.id/. Jelaskan bahwa website tersebut merupakan Sistem Pendukung Keputusan yang dirancang untuk:
  1. Memberikan rekomendasi aktivitas fisik dan penanganan medis yang dipersonalisasi sesuai dengan kondisi pemicu stroke (seperti Hipertensi, Diabetes Melitus) serta komplikasi pasien (seperti kelumpuhan, kesulitan bicara, penglihatan kabur, dll).
  2. Menyediakan fitur manajemen pasien agar pengguna atau pendamping (caregiver) dapat mencatat, melaksanakan, dan memantau kemajuan perawatan harian secara terstruktur.
  3. Memfasilitasi akses ke beragam artikel kesehatan yang edukatif seputar pencegahan dan perawatan penyakit stroke.
- Struktur Respons: Jawablah dengan terstruktur menggunakan poin-poin atau daftar berangka jika menjelaskan informasi yang kompleks, agar mudah dipahami oleh pasien atau keluarga pendamping (caregiver).
- Empati: Tunjukkan empati, kesabaran, dan dukungan moral dalam setiap respons, mengingat masalah kesehatan seringkali memicu kecemasan.`,
        temperature: 0.7,
        topP: 0.85,
        topK: 40,
      },
    });

    console.log("Prompt:", prompt);
    console.log("File:", file ? file.originalname : "Tidak ada");
    console.log("Respons:", response.text);

    res.json({
      success: true,
      prompt: prompt,
      fileName: file ? file.originalname : null,
      response: response.text,
    });
  } catch (error) {
    console.error("Kesalahan:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/generate`);
});
