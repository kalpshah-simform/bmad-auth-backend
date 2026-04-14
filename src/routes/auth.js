const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../prisma");
const dotenv = require("dotenv");
const crypto = require("crypto");
const emailService = require("../services/email");

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "change-me";
const SALT_ROUNDS = 10;
const tokenService = require("../services/token");
const { hashToken } = tokenService;

router.post("/register", async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "email and password required" });

  try {
    const existing = await prisma.authUser.findUnique({ where: { email } });
    if (existing)
      return res.status(409).json({ error: "Email already in use" });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.authUser.create({
      data: { email, passwordHash: hashed, name },
    });

    // Create an email verification token (store tokenHash)
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        purpose: "email_verification",
        expiresAt,
      },
    });

    // Send verification email (stubbed service)
    try {
      await emailService.sendVerification(user.email, token);
    } catch (e) {
      console.warn("Failed to send verification email (stub)", e && e.message);
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" },
    );
    const refreshToken = await tokenService.createRefreshToken(user.id);
    res.status(201).json({
      token: accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "email and password required" });

  try {
    const user = await prisma.authUser.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "1h",
    });
    const refreshToken = await tokenService.createRefreshToken(user.id);
    res.json({
      token,
      refreshToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Request password reset (forgot password) — generates a one-time reset token and emails it.
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "email required" });

  try {
    const user = await prisma.authUser.findUnique({ where: { email } });
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await prisma.verificationToken.create({
        data: {
          userId: user.id,
          tokenHash,
          purpose: "password_reset",
          expiresAt,
        },
      });
      try {
        await emailService.sendReset(user.email, token);
      } catch (e) {
        console.warn("Failed to send reset email (stub)", e && e.message);
      }
    }

    // Always return generic response to avoid account enumeration
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Rotate refresh token and issue new access token
router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body || {};
  if (!refreshToken)
    return res.status(400).json({ error: "refreshToken required" });

  try {
    const { newRaw, userId } =
      await tokenService.rotateRefreshToken(refreshToken);
    const user = await prisma.authUser.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ error: "Invalid token" });
    const accessToken = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" },
    );
    res.json({ token: accessToken, refreshToken: newRaw });
  } catch (err) {
    if (err.message === "invalid_token")
      return res.status(401).json({ error: "Invalid refresh token" });
    if (err.message === "token_reuse_detected")
      return res.status(401).json({ error: "Refresh token reuse detected" });
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Reset password using a single-use token and revoke all refresh tokens for the user
router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword)
    return res.status(400).json({ error: "token and newPassword required" });

  try {
    const tokenHash = hashToken(token);
    const v = await prisma.verificationToken.findFirst({
      where: { tokenHash, purpose: "password_reset" },
    });
    if (!v) return res.status(401).json({ error: "Invalid or expired token" });
    if (v.expiresAt && new Date(v.expiresAt) < new Date()) {
      return res.status(401).json({ error: "Token expired" });
    }

    const userId = v.userId;

    // Hash new password and update user
    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await prisma.authUser.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    // Revoke all existing refresh tokens for the user
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    // Remove the used verification token
    await prisma.verificationToken.delete({ where: { id: v.id } });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Verify email using a single-use verification token
router.post("/verify", async (req, res) => {
  const token = (req.body && req.body.token) || req.query.token;
  if (!token) return res.status(400).json({ error: "token required" });

  try {
    const tokenHash = hashToken(token);
    const v = await prisma.verificationToken.findFirst({
      where: { tokenHash, purpose: "email_verification" },
    });
    if (!v) return res.status(401).json({ error: "Invalid or expired token" });
    if (v.expiresAt && new Date(v.expiresAt) < new Date()) {
      return res.status(401).json({ error: "Token expired" });
    }

    // Activate the user's email
    await prisma.authUser.update({
      where: { id: v.userId },
      data: { isEmailVerified: true },
    });

    // Remove used verification token
    await prisma.verificationToken.delete({ where: { id: v.id } });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Logout: revoke a refresh token (accepts token in body or cookie)
router.post("/logout", async (req, res) => {
  const refreshToken =
    (req.body && req.body.refreshToken) ||
    (req.cookies && req.cookies.refreshToken);
  if (!refreshToken)
    return res.status(400).json({ error: "refreshToken required" });

  try {
    const tokenHash = hashToken(refreshToken);
    const existing = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    if (!existing) return res.json({ success: true });
    if (existing.revokedAt) return res.json({ success: true });

    await prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
