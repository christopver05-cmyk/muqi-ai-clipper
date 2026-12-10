
export async function analyzeTranscript(transcript, apiKey) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dipasang di Railway");
  }

  if (!transcript || transcript.trim().length < 100) {
    throw new Error("Transkrip terlalu pendek. Minimal 100 karakter.");
  }

  const prompt = `
Kamu adalah mesin AI clipping profesional seperti OpusClip.

Analisis transkrip video berikut dan pilih SEMUA momen terbaik
yang layak menjadi video pendek.

ATURAN:
1. Tentukan jumlah klip secara otomatis.
2. Prioritaskan hook yang kuat sejak detik pertama.
3. Pilih momen yang menarik, lucu, informatif, emosional,
   mengejutkan, atau berpotensi viral.
4. Setiap klip harus punya awal dan akhir yang jelas.
5. Jangan membuat timestamp palsu. Jika timestamp tidak tersedia,
   gunakan perkiraan dan beri label ESTIMASI.
6. Target durasi klip 20-90 detik.
7. Berikan judul, hook, alasan pemilihan, dan caption.
8. Jangan mengarang isi video.

FORMAT JAWABAN:

MUQI AI CLIP REPORT

TOTAL KLIP:
[Jumlah]

Untuk setiap klip:
- Nomor klip
- Timestamp mulai
- Timestamp selesai
- Judul
- Hook
- Alasan dipilih
- Caption
- Skor potensi viral (1-100)

TRANSKRIP:
${transcript}
`;

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 5000
        }
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Gemini API gagal");
  }

  const answer = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("");

  if (!answer) {
    throw new Error("AI tidak menghasilkan analisis");
  }

  return answer;
}
