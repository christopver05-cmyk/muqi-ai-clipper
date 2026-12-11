
import express from "express";
import cors from "cors";
import { execFile } from "node:child_process";
import { google } from "googleapis";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { analyzeTranscript } from "./ai.js";
import { transcribeAudio } from "./transcribe.js";

const app = express();
const PORT = process.env.PORT || 3000;

const TOKEN_PATH = "/data/google-token.json";
const FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;

const REDIRECT_URI =
  "https://muqi-ai-clipper-production.up.railway.app/auth/google/callback";

app.use(cors());
app.use(express.json({ limit: "10mb" }));

let oauthState = null;

function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    REDIRECT_URI
  );
}

async function saveTokens(tokens) {
  await mkdir("/data", { recursive: true });
  await writeFile(TOKEN_PATH, JSON.stringify(tokens));
}

async function getGoogleDrive() {
  const tokens = JSON.parse(
    await readFile(TOKEN_PATH, "utf8")
  );

  const auth = createOAuthClient();
  auth.setCredentials(tokens);

  return google.drive({
    version: "v3",
    auth
  });
}

// FFmpeg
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
    version: "4.0.0"
  });
});

// Login Google
app.get("/auth/google", (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID ||
      !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).send("Google OAuth belum dikonfigurasi");
  }

  oauthState = randomBytes(24).toString("hex");

  const auth = createOAuthClient();

  const url = auth.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/drive"
    ],
    state: oauthState
  });

  res.redirect(url);
});

// Callback Google
app.get("/auth/google/callback", async (req, res) => {
  try {
    if (!req.query.code || req.query.state !== oauthState) {
      return res.status(400).send("Login Google tidak valid");
    }

    oauthState = null;

    const auth = createOAuthClient();

    const { tokens } = await auth.getToken(req.query.code);

    await saveTokens(tokens);

    res.send(`
      <h2>Google Drive berhasil terhubung!</h2>
      <p>MUQI AI CLIPPER sudah mendapatkan izin Google Drive.</p>
      <a href="/">Kembali ke MUQI AI CLIPPER</a>
    `);

  } catch (error) {
    console.error("GOOGLE OAUTH ERROR:", error.message);
    res.status(500).send("Gagal menghubungkan Google: " + error.message);
  }
});

// Status Google Drive
app.get("/api/drive/status", async (req, res) => {
  try {
    const drive = await getGoogleDrive();

    const folder = await drive.files.get({
      fileId: FOLDER_ID,
      fields: "id,name,mimeType"
    });

    res.json({
      connected: true,
      folder: folder.data
    });

  } catch (error) {
    res.json({
      connected: false,
      error: error.message
    });
  }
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
      !["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"]
        .includes(validUrl.hostname)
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

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MUQI AI CLIPPER running on port ${PORT}`);
});
