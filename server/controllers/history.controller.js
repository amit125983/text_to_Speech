const fs = require("fs/promises");
const path = require("path");
const History = require("../models/History");
const storage = require("../services/storage.service");

const filePathOf = (item) =>
  path.join(
    __dirname,
    "..",
    "storage",
    "audio",
    String(item.user),
    item.fileName
  );

// Only finds items owned by the logged-in user
async function findOwned(req) {
  try {
    return await History.findOne({ _id: req.params.id, user: req.user.id });
  } catch {
    return null; // invalid id format
  }
}

exports.list = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const [items, total] = await Promise.all([
    History.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    History.countDocuments({ user: req.user.id }),
  ]);

  res.json({
    success: true,
    page,
    total,
    items: items.map((h) => ({
      id: h.id,
      text: h.text,
      language: h.language,
      voice: h.voice,
      createdAt: h.createdAt,
      audioUrl: `/api/history/${h.id}/audio`,
    })),
  });
};

// GET /api/history/:id/audio          -> stream for the player (supports seeking)
// GET /api/history/:id/audio?download=1 -> forces file download
exports.audio = async (req, res) => {
  const item = await findOwned(req);
  if (!item)
    return res.status(404).json({ success: false, error: "Not found" });

  const file = filePathOf(item);
  if (req.query.download === "1")
    return res.download(file, `speech-${item.id}.mp3`, (err) => {
      if (err && !res.headersSent)
        res.status(404).json({ success: false, error: "Audio file missing" });
    });

  res.sendFile(file, { headers: { "Content-Type": "audio/mpeg" } }, (err) => {
    if (err && !res.headersSent)
      res.status(404).json({ success: false, error: "Audio file missing" });
  });
};

// Delete the audio file from Cloudinary.
async function remove(publicId) {
  await cloudinary.uploader.destroy(publicId, OPTS);
}

exports.remove = async (req, res) => {
  const item = await findOwned(req);
  if (!item)
    return res.status(404).json({ success: false, error: "Not found" });

  await storage.remove(item.fileName).catch(() => {});
  await item.deleteOne();
  res.json({ success: true });
};
