const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "7d",
  });

const emailOk = (e) => typeof e === "string" && /^\S+@\S+\.\S+$/.test(e);

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || !name.trim())
    return res.status(400).json({ success: false, error: "Name is required" });
  if (!emailOk(email))
    return res
      .status(400)
      .json({ success: false, error: "Valid email is required" });
  if (typeof password !== "string" || password.length < 8)
    return res
      .status(400)
      .json({
        success: false,
        error: "Password must be at least 8 characters",
      });

  try {
    if (await User.findOne({ email: email.toLowerCase() }))
      return res
        .status(409)
        .json({ success: false, error: "Email already registered" });

    const user = await User.create({
      name: name.trim(),
      email,
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({
      success: true,
      token: sign(user.id),
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!emailOk(email) || typeof password !== "string")
    return res
      .status(400)
      .json({ success: false, error: "Email and password are required" });

  try {
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    // same message for both cases so attackers can't tell which part was wrong
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res
        .status(401)
        .json({ success: false, error: "Invalid email or password" });

    res.json({
      success: true,
      token: sign(user.id),
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user)
    return res
      .status(401)
      .json({ success: false, error: "User no longer exists" });
  res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
};
