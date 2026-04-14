const request = require("supertest");
const app = require("../src/index");

jest.mock("../src/prisma", () => ({
  authUser: { update: jest.fn() },
  verificationToken: { findFirst: jest.fn(), delete: jest.fn() },
}));

const prisma = require("../src/prisma");
const { hashToken } = require("../src/services/token");

beforeEach(() => {
  jest.clearAllMocks();
});

describe("POST /auth/verify", () => {
  test("valid token activates user", async () => {
    const raw = "valid-token-raw";
    const tokenHash = hashToken(raw);
    const future = new Date(Date.now() + 10000);
    prisma.verificationToken.findFirst.mockResolvedValue({
      id: "vt1",
      userId: "u1",
      tokenHash,
      purpose: "email_verification",
      expiresAt: future,
    });
    prisma.authUser.update.mockResolvedValue({
      id: "u1",
      isEmailVerified: true,
    });
    prisma.verificationToken.delete.mockResolvedValue({});

    const res = await request(app).post("/auth/verify").send({ token: raw });
    expect(res.status).toBe(200);
    expect(prisma.authUser.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "u1" } }),
    );
    expect(prisma.verificationToken.delete).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "vt1" } }),
    );
  });

  test("invalid token returns 401", async () => {
    prisma.verificationToken.findFirst.mockResolvedValue(null);
    const res = await request(app).post("/auth/verify").send({ token: "nope" });
    expect(res.status).toBe(401);
  });

  test("expired token returns 401", async () => {
    const raw = "expired-raw";
    const tokenHash = hashToken(raw);
    const past = new Date(Date.now() - 10000);
    prisma.verificationToken.findFirst.mockResolvedValue({
      id: "vt2",
      userId: "u2",
      tokenHash,
      purpose: "email_verification",
      expiresAt: past,
    });

    const res = await request(app).post("/auth/verify").send({ token: raw });
    expect(res.status).toBe(401);
  });
});
