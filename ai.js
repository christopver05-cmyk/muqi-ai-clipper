
export async function analyzeTranscript(transcript, apiKey) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dipasang");
  }

  if (!transcript || transcript.trim().length < 100) {
    throw new Error("Transkrip minimal 100 karakter");
  }

  const prompt = `
Kamu adalah MUQI AI CLIPPER, editor video profesional.

Analisis transkrip berikut.
Pilih semua momen terbaik untuk dijadikan video pendek.
Tentukan sendiri jumlah klip berdasarkan kualitas momen.

Untuk setiap klip berikan:
1. Nomor klip
2. Timestamp mulai dan selesai jika tersedia
3. Judul menarik
4. Hook pembuka
5. Alasan pemilihan
6. Caption bahasa Inggris
7. Skor potensi viral 1-100

Jangan mengarang timestamp.
Jika timestamp tidak tersedia, tulis ESTIMASI.

Target durasi setiap klip 20-90 detik.

TRANSKRIP:
${transcript}
`;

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
          parts: [{ text: prompt }]
        }],
        generationConfig: {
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
    throw new Error("Gemini tidak menghasilkan jawaban");
  }

  return answer;
}
