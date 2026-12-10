import { execFile } from "node:child_process";

execFile("ffmpeg", ["-version"], (error, stdout) => {
  if (error) {
    console.error("FFMPEG ERROR:", error.message);
  } else {
    console.log("FFMPEG SIAP DIGUNAKAN");
    console.log(stdout.split("\n")[0]);
  }
});
import express from "express";
import cors from "cors";
import { analyzeTranscript } from "./ai.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({
    status: "online",
    app: "MUQI AI CLIPPER",
    version: "2.1.0"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { transcript } = req.body;

    if (!transcript) {
      return res.status(400).json({
        error: "Transkrip video wajib diisi"
      });
    }

    const result = await analyzeTranscript(
      transcript,
      process.env.GEMINI_API_KEY
    );

    return res.json({
      success: true,
      answer: result
    });

  } catch (error) {
    console.error("MUQI ERROR:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MUQI AI CLIPPER running on port ${PORT}`);
});
