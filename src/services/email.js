const util = require("util");

async function sendVerification(email, token) {
  // Dev stub: log the verification link. Replace with provider integration in prod.
  const link = `https://example.com/verify?token=${token}`;
  console.log(`(email stub) Send verification to ${email}: ${link}`);
  return Promise.resolve();
}

async function sendReset(email, token) {
  const link = `https://example.com/reset-password?token=${token}`;
  console.log(`(email stub) Send password reset to ${email}: ${link}`);
  return Promise.resolve();
}

module.exports = { sendVerification, sendReset };
