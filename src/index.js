const express = require("express");
const dotenv = require("dotenv");
const bodyParser = require("express").json;
const cors = require("cors");
const authRoutes = require("./routes/auth");
const authMiddleware = require("./middleware/auth");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Configure CORS to allow requests from the frontend (Vite default: http://localhost:5173)
const FRONTEND_ORIGIN =
  process.env.CORS_ORIGIN ||
  process.env.FRONTEND_ORIGIN ||
  "http://localhost:5173";
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));

app.use(bodyParser());

app.use("/auth", authRoutes);

// Protected example route
app.get("/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

app.get("/", (req, res) => res.json({ status: "ok" }));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
