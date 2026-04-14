const crypto = require("crypto");
const prisma = require("../prisma");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function createRefreshToken(userId, expiresInDays = 30) {
  const raw = crypto.randomBytes(48).toString("hex");
  const tokenHash = hashToken(raw);
  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { userId, tokenHash, expiresAt } });
  return raw;
}

async function rotateRefreshToken(oldRawToken) {
  const oldHash = hashToken(oldRawToken);
  const existing = await prisma.refreshToken.findUnique({
    where: { tokenHash: oldHash },
  });
  if (!existing) throw new Error("invalid_token");
  if (existing.revokedAt) {
    // Token reuse detected - revoke all tokens for user
    await prisma.refreshToken.updateMany({
      where: { userId: existing.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new Error("token_reuse_detected");
  }

  // Revoke the old token
  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() },
  });

  // Create new token
  const newRaw = crypto.randomBytes(48).toString("hex");
  const newHash = hashToken(newRaw);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({
    data: { userId: existing.userId, tokenHash: newHash, expiresAt },
  });

  return { newRaw, userId: existing.userId };
}

module.exports = { createRefreshToken, rotateRefreshToken, hashToken };
