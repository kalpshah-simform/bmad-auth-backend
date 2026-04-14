---
stepsCompleted:
  - step-01-init
inputDocuments:
  - _bmad-output/planning-artifacts/prd.md
  - _bmad-output/project-context.md
workflowType: 'architecture'
project_name: 'bmad-auth-backend'
user_name: 'Kalp'
date: '2026-04-13'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

---

## Initialization Report

- PRD: `_bmad-output/planning-artifacts/prd.md` — found and referenced.
- Project context: `_bmad-output/project-context.md` — found and referenced.
- UX Design: none found.
- Research: none found.

Files listed in `inputDocuments` will be loaded in full when we proceed further.

Ready to continue to project context analysis (step-02). Reply with `C` to continue.

## Project Context Analysis

### Requirements Overview

**Functional Requirements**
- Signup: create account with email + password (optional name); trigger email verification.
- Login: authenticate with email + password; return JWT access token and refresh token.
- Token lifecycle: short-lived JWT access tokens (current: 1h) + long-lived refresh tokens stored/rotated.
- Password reset: generate single-use, expiring reset tokens delivered by email.
- Email verification: generate single-use verification tokens after signup.
- User management: endpoint to return current user (`GET /me`) using JWT auth.

**Non-Functional Requirements**
- Security: password hashing (bcryptjs, SALT_ROUNDS=10), JWT signing with secure `JWT_SECRET`, avoid default fallbacks in production.
- Consistency: consistent error JSON shape `{ error: "message" }`.
- Maintainability: CommonJS module style, centralized Prisma client usage.
- Operability: require clear env vars (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `PORT`), migrations via Prisma.
- Testability: unit tests with Prisma mocked; integration tests against a test DB.

### Scale & Complexity
- Primary domain: Authentication API / Identity service (backend API).
- Complexity level: Medium — security-sensitive (token handling, password reset, email), DB schema alignment, token revocation/rotation adds complexity.
- Architectural components likely required: API server, Auth domain service, Token store (refresh tokens), Email delivery service, Database (Postgres), Background job worker or cron for token cleanup, Test harness.

### Technical Constraints & Dependencies
- Node.js >=16 and CommonJS (`require` / `module.exports`) enforced.
- Prisma ^5.0.0 used; `prisma/schema.prisma` currently specifies PostgreSQL (env-driven). README mentions SQLite — this mismatch must be resolved before running migrations.
- Current code references `prisma.user` and `password` while Prisma schema provides `User`/`AuthUser` and `passwordHash` — code/schema must be aligned.
- Use `dotenv` for local development; production must use secure env management.
- Email sending provider not specified — pick and document provider (SMTP, SendGrid, SES) and secrets.
- Refresh tokens require persistent storage (DB model with tokenHash) and secure hashing of stored tokens.

### Cross-Cutting Concerns
- Security and secrets management (no defaults in production).
- Data model alignment (code ↔ Prisma schema) to avoid runtime errors.
- Token revocation and refresh rotation strategy (single-use refresh tokens, reuse-detection, blacklisting).
- Idempotency of account-creation and token endpoints (race conditions).
- Observability: logging for auth events, error tracking, and audit trails for security-relevant actions (login failures, token issuance, revocations).

Ready to proceed to architectural decisions. Reply with [A] Advanced Elicitation, [P] Party Mode, or [C] Continue to step-03.

## Finalized Architecture Decisions (2026-04-13)

### 1. System Overview
- Purpose: Lightweight Authentication API that provides signup, login, JWT access tokens, refresh tokens with rotation, email verification, and password reset.
- Primary responsibilities: user lifecycle, token lifecycle management, secure credential storage, and reliable email delivery for verification/reset flows.

### 2. Technology Stack
- Runtime: Node.js (>=16) using CommonJS modules.
- Web framework: Express 4.x.
- ORM: Prisma (v5+) with PostgreSQL in production (datasource defined in `prisma/schema.prisma`).
- Auth: `jsonwebtoken` for access tokens, `bcryptjs` for password hashing.
- Testing: Jest + Supertest for unit and integration tests.

### 3. Data Model (summary)
- `AuthUser` (table): id (UUID), email (unique), passwordHash, isEmailVerified (bool), createdAt, updatedAt.
- `RefreshToken`: id (UUID), userId, tokenHash, createdAt, expiresAt, replacedByTokenId (nullable), revokedAt (nullable), metadata (ip/user-agent).
- `VerificationToken` / `ResetToken`: single-use token records with userId, tokenHash, expiresAt, purpose enum.

Note: Use Prisma migrations for schema changes. Resolve the README vs schema provider mismatch before running production migrations.

### 4. Token Strategy & Security
- Access tokens: short-lived JWTs (default 1h) signed with `JWT_SECRET`; store no sensitive data in token body beyond minimal claims (sub, iat, exp, jti).
- Refresh tokens: long-lived opaque tokens stored hashed in DB; implement rotation on use: issue new refresh token, save its hash, mark previous as replaced; if reuse detected, revoke all user tokens and force re-authentication.
- Hashing: use a fast HMAC or bcrypt to store refresh token fingerprints (current implementation uses bcryptjs for passwordHash; a secure HMAC with server-side secret is acceptable for token hashes if performance is a concern).
- Password hashing: `bcryptjs`, SALT_ROUNDS=10 (configurable via env); never log plaintext passwords.
- Token transmission: refresh tokens sent via HTTP-only Secure cookies in browsers (recommended) or response bodies for non-browser clients; document choice in client integration guide.

### 5. API Surface (contract)
- POST /auth/register — body: { email, password, name? } => 201 on success; sends verification email; returns access + refresh tokens.
- POST /auth/login — body: { email, password } => 200; returns access + refresh tokens.
- POST /auth/refresh — body/cookie: { refreshToken } => 200; rotates refresh token and returns new tokens.
- POST /auth/verify-email — body: { token } => 200; marks email verified.
- POST /auth/request-reset — body: { email } => 200; sends reset email.
- POST /auth/reset-password — body: { token, newPassword } => 200; rotates/revokes refresh tokens, updates passwordHash.
- GET /me — header Authorization: Bearer <access-token> => 200; returns user profile.

### 6. Operational & Deployment
- Environment variables (required): `DATABASE_URL`, `JWT_SECRET`, `PORT` (optional), `EMAIL_PROVIDER_*` secrets.
- Migrations: use `prisma migrate deploy` in CI/CD and `prisma migrate dev` locally only.
- Database: Postgres for production; provide `DATABASE_URL` in CI and staging. Keep `schema.prisma` canonical.
- Email provider: integrate an external provider (SendGrid, SES, or SMTP) behind `src/services/email.js`. Use feature flags for disposable/no-op in dev.
- Secrets: never commit `.env`; use secret manager in production (Vault, AWS Secrets Manager, etc.).

### 7. Observability & Monitoring
- Logging: structured logs for auth events (INFO: login success/failure; WARN: token reuse detected; ERROR: internal errors).
- Metrics: counters for login attempts, token rotations, token reuse events, reset requests.
- Auditing: persist critical events (token revocation, password resets) for security investigations.

### 8. Testing Strategy
- Unit tests: mock Prisma for fast, deterministic tests (current coverage exists for register/login/refresh/reset flows).
- Integration tests: run against ephemeral Postgres instance in CI (use `pgtest`, Docker Compose, or GitHub Actions service container) to verify migrations and queries.
- Security tests: fuzz token endpoints, test reuse-detection, and verify token revocation on reset.

### 9. Migration & Rollout Plan
1. Reconcile `README.md` and `prisma/schema.prisma` to confirm datasource (Postgres chosen).
2. Add `README.md`/`.env.example` documenting required env variables and startup steps.
3. Run migrations in staging and run integration tests.
4. Deploy to production with phased rollout and monitoring enabled; rotate `JWT_SECRET` only with coordinated logout if needed.

### 10. Open Decisions / Risks
- Email provider selection and rate limits (choose provider and configure retry/backoff).
- Where to store refresh tokens for browser apps (cookies vs local storage) — recommend HTTP-only Secure cookies.
- DB provider mismatch (README vs schema) must be fixed before CI migrations.

### 11. Next Steps (implementation handoff)
- Finalize `README.md` `.env.example` and migration instructions.
- Implement production-grade email provider integration in `src/services/email.js`.
- Add integration tests against an ephemeral Postgres in CI.
- Harden logging and secrets management for deployed environments.

---

_Document saved: _bmad-output/planning-artifacts/architecture.md_

