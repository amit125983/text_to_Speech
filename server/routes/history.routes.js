const router = require("express").Router();
const auth = require("../middleware/auth");
const c = require("../controllers/history.controller");

router.use(auth); // every history route needs login

router.get("/", c.list);
router.get("/:id/audio", c.audio);
router.get("/:id/stream", require("../controllers/tts.controller").stream);
router.delete("/:id", c.remove);

module.exports = router;
