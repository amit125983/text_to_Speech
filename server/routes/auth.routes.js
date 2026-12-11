const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth");
const c = require("../controllers/auth.controller");

const limiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 20,
  message: { success: false, error: "Too many attempts, try again later" },
});

router.post("/register", limiter, c.register);
router.post("/login", limiter, c.login);
router.get("/me", auth, c.me);

module.exports = router;
