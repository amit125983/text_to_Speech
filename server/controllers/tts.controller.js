const tts = require("../services/tts.service");
const storage = require("../services/storage.service");

const languages = require("../utils/languages");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const History = require("../models/History");
const translateSvc = require("../services/translate.service");

// Common error handler
function handleError(err, res) {
  const raw = err.response?.data;

  console.error(
    "TTS ERROR:",
    Buffer.isBuffer(raw) ? raw.toString() : raw || err.message
  );

  const status = err.response?.status;

  if (status === 429) {
    return res.status(429).json({
      success: false,
      error: "TTS quota exceeded",
    });
  }

  if (status === 401 || status === 403) {
    return res.status(500).json({
      success: false,
      error: "TTS authentication failed (check API key)",
    });
  }

  if ([400, 402, 422].includes(status)) {
    return res.status(400).json({
      success: false,
      error: "TTS rejected the request",
    });
  }

  return res.status(503).json({
    success: false,
    error: "TTS service unavailable",
  });
}

exports.generate = async (req, res) => {
  try {
    console.log("TTS REQUEST:", {
      text: req.body.text,
      language: req.body.language,
      voice: req.body.voice,
    });

    // Generate audio using ElevenLabs
    const audio = await tts.synthesize(req.body);

    console.log("TTS GENERATED:", audio.length, "bytes");

    // Upload audio to Cloudinary
    const fileName = await storage.save(audio, req.user.id);

    console.log("CLOUDINARY UPLOADED:", fileName);

    // Save history in MongoDB
    const item = await History.create({
      user: req.user.id,
      text: req.body.text,
      language: req.body.language,
      voice: req.body.voice,
      fileName,
    });

    console.log("HISTORY SAVED:", item.id);

    // Return history ID to frontend
    return res.status(200).json({
      success: true,
      historyId: item.id,
      message: "Audio generated and saved successfully",
    });
  } catch (err) {
    console.error("GENERATE ERROR:", err.message);
    return handleError(err, res);
  }
};

// Stream audio from Cloudinary or old local storage
exports.stream = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("STREAM ID:", id);
    console.log("LOGGED IN USER:", req.user.id);

    // Find history belonging to logged-in user
    const item = await History.findOne({
      _id: id,
      user: req.user.id,
    });
    console.log("HISTORY FOUND:", item);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: "Audio history not found",
      });
    }

    let audioStream;

    // New Cloudinary audio records
    if (item.fileName.startsWith("tts/")) {
      console.log("BEFORE CLOUDINARY STREAM");
      audioStream = await storage.stream(item.fileName);
      console.log("AFTER CLOUDINARY STREAM");
    } else {
      // Old local audio records
      const safeFileName = path.basename(item.fileName);

      if (safeFileName !== item.fileName) {
        return res.status(400).json({
          success: false,
          error: "Invalid audio filename",
        });
      }

      const audioPath = path.join(
        __dirname,
        "..",
        "storage",
        "audio",
        req.user.id,
        safeFileName
      );

      try {
        await fsp.access(audioPath);
      } catch {
        return res.status(404).json({
          success: false,
          error: "Audio file not found",
        });
      }

      audioStream = fs.createReadStream(audioPath);
    }

    res.set({
      "Content-Type": "audio/mpeg",
      "Cache-Control": "private, no-store",
    });

    audioStream.on("error", (err) => {
      console.error("AUDIO STREAM ERROR:", err.message);

      if (!res.headersSent) {
        res.status(502).json({
          success: false,
          error: "Audio streaming failed",
        });
      } else {
        res.destroy(err);
      }
    });
    console.log("AUDIO STREAM TYPE:", typeof audioStream);
    console.log("AUDIO STREAM PIPE:", typeof audioStream.pipe);

    audioStream.on("end", () => {
      console.log("AUDIO STREAM ENDED");
    });

    audioStream.on("error", (err) => {
      console.error("AUDIO STREAM ERROR:", err);
    });

    res.on("finish", () => {
      console.log("RESPONSE FINISHED");
    });
    audioStream.pipe(res);
  } catch (err) {
    console.error("STREAM CONTROLLER ERROR:", err.message);

    if (!res.headersSent) {
      res.status(503).json({
        success: false,
        error: "Unable to stream audio",
      });
    }
  }
};

// Get available voices
exports.voices = async (req, res) => {
  const { language } = req.query;

  if (!languages[language]) {
    return res.status(400).json({
      success: false,
      error: "Unsupported or missing language",
    });
  }

  try {
    const voices = await tts.listVoices(language);
    return res.json({ voices });
  } catch (err) {
    return handleError(err, res);
  }
};

// Get supported languages
exports.languages = (req, res) => {
  return res.json({
    languages: Object.entries(languages).map(([code, name]) => ({
      code,
      name,
    })),
  });
};

// Translate text

exports.translate = async (req, res) => {
  const { text, language } = req.body || {};

  const max = Number(process.env.MAX_CHARS) || 500;

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      success: false,
      error: "Text must not be empty",
    });
  }

  if (text.length > max) {
    return res.status(400).json({
      success: false,
      error: `Text exceeds ${max} characters`,
    });
  }

  if (!languages[language]) {
    return res.status(400).json({
      success: false,
      error: "Unsupported language",
    });
  }

  try {
    console.log("TRANSLATE REQUEST:", {
      originalText: text,
      selectedLanguage: language,
      targetLanguage: language.split("-")[0],
    });

    const translatedText =
      language === "en-US"
        ? text.trim()
        : await translateSvc.translate(text.trim(), language.split("-")[0]);

    console.log("FINAL TRANSLATED TEXT:", translatedText);

    return res.status(200).json({
      success: true,
      originalText: text,
      language,
      text: translatedText,
    });
  } catch (err) {
    console.error("TRANSLATE ERROR:", err.message);

    return res.status(503).json({
      success: false,
      error: err.message || "Translation service unavailable",
    });
  }
};
