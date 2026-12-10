
import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({
    status: "online",
    app: "MUQI AI CLIPPER",
    version: "2.0.0",
    message: "Backend is ready"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { youtubeUrl } = req.body;

    if (!youtubeUrl) {
      return res.status(400).json({
        error: "YouTube URL wajib diisi"
      });
    }

    const validUrl =
      /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(youtubeUrl);

    if (!validUrl) {
      return res.status(400).json({
        error: "Link YouTube tidak valid"
      });
    }

    return res.json({
      success: true,
      status: "received",
      message: "Link video berhasil diterima. Mesin analisis akan ditambahkan pada tahap berikutnya.",
      youtubeUrl,
      clips: []
    });

  } catch (error) {
    return res.status(500).json({
      error: "Server error",
      details: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MUQI AI CLIPPER running on port ${PORT}`);
});
