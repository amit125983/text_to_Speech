require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.set("trust proxy", 1);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN,
    exposedHeaders: ["X-History-Id", "Content-Disposition"], // lets React read them
  })
);
app.use(express.json({ limit: "10kb" }));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/history", require("./routes/history.routes"));
app.use("/api", require("./routes/tts.routes"));

app.use((req, res) =>
  res.status(404).json({ success: false, error: "Not found" })
);
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: status === 500 ? "Server error" : err.message,
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5008, () =>
      console.log("Server running:", process.env.PORT || 5008)
    );
  })
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });
