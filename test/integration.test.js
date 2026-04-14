const request = require("supertest");
const { execSync } = require("child_process");
const app = require("../src/index");
const { PrismaClient } = require("@prisma/client");

// Run integration tests only when explicitly enabled to avoid hitting real DBs accidentally
// Set RUN_INTEGRATION=1 in CI to enable these tests.
const describeIf =
  process.env.RUN_INTEGRATION === "1" ? describe : describe.skip;

describeIf("Integration tests (requires DATABASE_URL)", () => {
  const prisma = new PrismaClient();

  beforeAll(async () => {
    // Expect CI or local to have applied schema (use `npx prisma db push` or migrations beforehand)
    // Clean up tables used in tests
    await prisma.refreshToken.deleteMany().catch(() => {});
    await prisma.verificationToken.deleteMany().catch(() => {});
    await prisma.authUser.deleteMany().catch(() => {});
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("POST /auth/register creates a user and returns tokens", async () => {
    const email = `int-test+${Date.now()}@example.com`;
    const res = await request(app)
      .post("/auth/register")
      .send({ email, password: "Password123!" })
      .expect(201);

    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");

    // Confirm user created in DB
    const user = await prisma.authUser.findUnique({ where: { email } });
    expect(user).not.toBeNull();
  });
});
