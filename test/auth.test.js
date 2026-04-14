const request = require("supertest");
const app = require("../src/index");

// Mock prisma to control DB behavior
jest.mock("../src/prisma", () => ({
  authUser: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  verificationToken: {
    create: jest.fn(),
    findFirst: jest.fn(),
    delete: jest.fn(),
  },
  refreshToken: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
}));

const prisma = require("../src/prisma");

beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = "test-secret";
});

describe("POST /auth/register", () => {
  test("returns 400 for missing email/password", async () => {
    const res = await request(app).post("/auth/register").send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("returns 409 when email already exists", async () => {
    prisma.authUser.findUnique.mockResolvedValue({
      id: "u1",
      email: "a@b.com",
    });
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "a@b.com", password: "pass" });
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty("error");
  });

  test("creates user and returns token on success", async () => {
    prisma.authUser.findUnique.mockResolvedValue(null);
    prisma.authUser.create.mockResolvedValue({
      id: "u2",
      email: "new@b.com",
      name: "New",
    });
    prisma.verificationToken.create.mockResolvedValue({});

    const res = await request(app)
      .post("/auth/register")
      .send({ email: "new@b.com", password: "pass", name: "New" });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body).toHaveProperty("user");
    expect(res.body.user.email).toBe("new@b.com");
  });
});

describe("POST /auth/login and /auth/refresh", () => {
  test("login returns refreshToken on success", async () => {
    const bcrypt = require("bcryptjs");
    const hashed = bcrypt.hashSync("pass", 10);
    prisma.authUser.findUnique.mockResolvedValue({
      id: "u3",
      email: "log@b.com",
      passwordHash: hashed,
      name: "Log",
    });
    prisma.refreshToken.create.mockResolvedValue({});

    const res = await request(app)
      .post("/auth/login")
      .send({ email: "log@b.com", password: "pass" });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("refreshToken");
    expect(res.body).toHaveProperty("token");
  });

  test("refresh rotates token and returns new tokens", async () => {
    // prepare existing token
    const oldRaw = "oldrawtoken";
    const { hashToken } = require("../src/services/token");
    const oldHash = hashToken(oldRaw);
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: "rt1",
      userId: "u3",
      tokenHash: oldHash,
      revokedAt: null,
    });
    prisma.refreshToken.update.mockResolvedValue({});
    prisma.refreshToken.create.mockResolvedValue({});
    prisma.authUser.findUnique.mockResolvedValue({
      id: "u3",
      email: "log@b.com",
      name: "Log",
    });

    const res = await request(app)
      .post("/auth/refresh")
      .send({ refreshToken: oldRaw });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body).toHaveProperty("refreshToken");
  });
});

describe("POST /auth/reset-password", () => {
  test("reset updates password and revokes refresh tokens", async () => {
    const oldRaw = "reset-token-raw";
    const { hashToken } = require("../src/services/token");
    const tokenHash = hashToken(oldRaw);
    const future = new Date(Date.now() + 10000);
    prisma.verificationToken.findFirst.mockResolvedValue({
      id: "vt1",
      userId: "u3",
      tokenHash,
      purpose: "password_reset",
      expiresAt: future,
    });
    prisma.authUser.update.mockResolvedValue({ id: "u3", email: "log@b.com" });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 2 });
    prisma.verificationToken.delete.mockResolvedValue({});

    const res = await request(app)
      .post("/auth/reset-password")
      .send({ token: oldRaw, newPassword: "newpass" });
    expect(res.status).toBe(200);
    expect(prisma.authUser.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "u3" } }),
    );
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u3", revokedAt: null } }),
    );
  });
});
