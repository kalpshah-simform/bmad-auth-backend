const express = require("express");
const dotenv = require("dotenv");
const bodyParser = require("express").json;
const authRoutes = require("./routes/auth");
const authMiddleware = require("./middleware/auth");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(bodyParser());

app.use('/auth', authRoutes);

// Protected example route
app.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

app.get('/', (req, res) => res.json({ status: 'ok' }));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
