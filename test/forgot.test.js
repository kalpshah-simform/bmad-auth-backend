const request = require("supertest");
const app = require("../src/index");

jest.mock("../src/prisma", () => ({
  authUser: { findUnique: jest.fn() },
  verificationToken: { create: jest.fn() },
}));
jest.mock("../src/services/email", () => ({ sendReset: jest.fn() }));

const prisma = require("../src/prisma");
const emailService = require("../src/services/email");

beforeEach(() => jest.clearAllMocks());

describe("POST /auth/forgot-password", () => {
  test("creates token and sends email when user exists", async () => {
    prisma.authUser.findUnique.mockResolvedValue({
      id: "u1",
      email: "a@b.com",
    });
    prisma.verificationToken.create.mockResolvedValue({});
    emailService.sendReset.mockResolvedValue();

    const res = await request(app)
      .post("/auth/forgot-password")
      .send({ email: "a@b.com" });
    expect(res.status).toBe(200);
    expect(prisma.verificationToken.create).toHaveBeenCalled();
    expect(emailService.sendReset).toHaveBeenCalledWith(
      "a@b.com",
      expect.any(String),
    );
  });

  test("returns success even when user does not exist (no enumeration)", async () => {
    prisma.authUser.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post("/auth/forgot-password")
      .send({ email: "no@one.com" });
    expect(res.status).toBe(200);
    expect(prisma.verificationToken.create).not.toHaveBeenCalled();
    expect(emailService.sendReset).not.toHaveBeenCalled();
  });
});
