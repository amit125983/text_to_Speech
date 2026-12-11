const languages = require("../utils/languages");

module.exports = (req, res, next) => {
  if (!req.is("application/json"))
    return res
      .status(400)
      .json({ success: false, error: "Content-Type must be application/json" });

  const { text, language, voice } = req.body || {};
  const max = Number(process.env.MAX_CHARS) || 500;

  if (typeof text !== "string" || !text.trim())
    return res
      .status(400)
      .json({ success: false, error: "Text must not be empty" });
  if (text.length > max)
    return res
      .status(400)
      .json({ success: false, error: `Text exceeds ${max} characters` });
  if (!languages[language])
    return res
      .status(400)
      .json({ success: false, error: "Unsupported language" });
  if (typeof voice !== "string" || !/^[A-Za-z0-9]{10,30}$/.test(voice))
    return res.status(400).json({ success: false, error: "Invalid voice" });

  req.body.text = text.trim();
  next();
};
