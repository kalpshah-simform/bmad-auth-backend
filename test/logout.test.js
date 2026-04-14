const request = require("supertest");
const app = require("../src/index");

jest.mock("../src/prisma", () => ({
  refreshToken: {
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  authUser: { findUnique: jest.fn(), update: jest.fn() },
}));

const prisma = require("../src/prisma");
const { hashToken } = require("../src/services/token");

beforeEach(() => jest.clearAllMocks());

describe("POST /auth/logout", () => {
  test("revokes existing refresh token and returns 200", async () => {
    const raw = "logout-raw-token";
    const tokenHash = hashToken(raw);
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: "rt1",
      userId: "u1",
      tokenHash,
      revokedAt: null,
    });
    prisma.refreshToken.update.mockResolvedValue({});

    const res = await request(app)
      .post("/auth/logout")
      .send({ refreshToken: raw });
    expect(res.status).toBe(200);
    expect(prisma.refreshToken.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "rt1" } }),
    );
  });

  test("subsequent use of revoked token is rejected on refresh", async () => {
    const raw = "logout-raw-token";
    const tokenHash = hashToken(raw);
    // Simulate token already revoked
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: "rt1",
      userId: "u1",
      tokenHash,
      revokedAt: new Date(),
    });

    const res = await request(app)
      .post("/auth/refresh")
      .send({ refreshToken: raw });
    expect(res.status).toBe(401);
  });
});
