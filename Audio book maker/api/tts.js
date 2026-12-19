import * as googleTTS from "google-tts-api";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text, lang = "en", slow = false } = req.body || {};

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Missing text chunk." });
    }

    const clean = text.replace(/\s+/g, " ").trim().slice(0, 3500);

    const chunks = await googleTTS.getAllAudioBase64(clean, {
      lang,
      slow: Boolean(slow),
      host: "https://translate.google.com",
      timeout: 25000
    });

    const buffers = chunks.map((item) => Buffer.from(item.base64, "base64"));
    const mp3Buffer = Buffer.concat(buffers);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(mp3Buffer);
  } catch (err) {
    console.error("TTS Error:", err);
    return res.status(500).json({ error: err.message || "TTS conversion failed." });
  }
}
