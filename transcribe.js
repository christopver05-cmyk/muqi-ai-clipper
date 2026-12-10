
export async function transcribeAudio(videoUrl, apiKey) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dipasang");
  }

  if (!videoUrl || !videoUrl.includes("youtube.com") && !videoUrl.includes("youtu.be")) {
    throw new Error("Link YouTube tidak valid");
  }

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            {
              fileData: {
                fileUri: videoUrl,
                mimeType: "video/*"
              }
            },
            {
              text: "Analisis video ini. Buat transkrip dan identifikasi momen menarik. Sertakan timestamp mulai dan selesai untuk setiap momen. Jangan mengarang timestamp."
            }
          ]
        }]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Gemini gagal membaca video");
  }

  return data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("") || "Tidak ada hasil analisis";
}
