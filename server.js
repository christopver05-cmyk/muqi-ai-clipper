
import express from "express";
import cors from "cors";
import { execFile } from "node:child_process";
import { analyzeTranscript } from "./ai.js";
import { transcribeAudio } from "./transcribe.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Cek FFmpeg
execFile("ffmpeg", ["-version"], (error, stdout) => {
  if (error) {
    console.error("FFMPEG ERROR:", error.message);
  } else {
    console.log("FFMPEG SIAP DIGUNAKAN");
    console.log(stdout.split("\n")[0]);
  }
});

// Halaman utama
app.get("/", (req, res) => {
  res.json({
    status: "online",
    app: "MUQI AI CLIPPER",
    version: "3.0.0"
  });
});

// Pemeriksaan server
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    app: "MUQI AI CLIPPER"
  });
});

// Analisis transkrip
app.post("/api/analyze", async (req, res) => {
  try {
    const { transcript } = req.body;

    if (!transcript) {
      return res.status(400).json({
        success: false,
        error: "Transkrip wajib diisi"
      });
    }

    const result = await analyzeTranscript(
      transcript,
      process.env.GEMINI_API_KEY
    );

    res.json({
      success: true,
      answer: result
    });

  } catch (error) {
    console.error("ANALYZE ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Analisis video YouTube
app.post("/api/youtube", async (req, res) => {
  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({
        success: false,
        error: "Link YouTube wajib diisi"
      });
    }

    const validUrl = new URL(videoUrl);

    if (
      !["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(validUrl.hostname)
    ) {
      return res.status(400).json({
        success: false,
        error: "Link YouTube tidak valid"
      });
    }

    const result = await transcribeAudio(
      videoUrl,
      process.env.GEMINI_API_KEY
    );

    res.json({
      success: true,
      result
    });

  } catch (error) {
    console.error("YOUTUBE ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Jalankan server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`MUQI AI CLIPPER running on port ${PORT}`);
});
