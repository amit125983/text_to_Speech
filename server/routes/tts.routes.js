const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth");
const validateTts = require("../middleware/validateTts");
const c = require("../controllers/tts.controller");

// TTS rate limiter
const limiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  message: {
    success: false,
    error: "Too many requests, try again later",
  },
});

const translateLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  message: {
    success: false,
    error: "Too many requests, try again later",
  },
});

// Public routes
router.get("/health", (req, res) => res.json({ status: "ok" }));

router.get("/languages", c.languages);
router.get("/voices", c.voices);

// Protected routes
router.post("/tts", auth, limiter, validateTts, c.generate);

router.post("/translate", auth, translateLimiter, c.translate);

// Stream audio from history (protected)
router.get("/history/:id/stream", auth, c.stream);

module.exports = router;
