---
stepsCompleted:
  - step-01-validate-prerequisites
inputDocuments:
  - _bmad-output/planning-artifacts/prd.md
  - _bmad-output/planning-artifacts/architecture.md
  - _bmad-output/project-context.md
---

# bmad-auth-backend - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for bmad-auth-backend, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Signup — create account with email + password; send email verification.

FR2: Login — authenticate with email + password; return access + refresh tokens.

FR3: Access tokens — short-lived JWTs (e.g., 1h) for authenticated requests.

FR4: Refresh tokens — long-lived tokens persisted in DB, rotated on use, and revocable.

FR5: Password reset — generate single-use expiring reset tokens delivered via email.

FR6: Email verification — generate single-use verification tokens after signup.

FR7: Get current user — protected `GET /me` endpoint using JWT auth.

### NonFunctional Requirements

NFR1: Security — password hashing using `bcryptjs` with SALT_ROUNDS=10; `JWT_SECRET` required in production.

NFR2: Error shape — consistent JSON error responses with `{ error: "message" }`.

NFR3: Maintainability — CommonJS module style and centralized `src/prisma.js` client usage.

NFR4: Operability — document required env vars (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `PORT`) and use Prisma migrations.

NFR5: Testability — unit tests with Prisma mocked; integration tests against a test database.

### Additional Requirements

- Align Prisma schema models and field names with application code (e.g., `AuthUser` vs `prisma.user`, `passwordHash` vs `password`).
- Confirm DB provider (Prisma schema lists PostgreSQL) and update README/.env.example accordingly.
- Select and document an email provider (SMTP/SendGrid/AWS SES) and required secrets.
- Persist refresh tokens securely using a hashed token (`tokenHash`) and implement rotation and revocation strategies.
- Implement observability for auth events (login attempts, token issuance, revocations) for auditing.

### UX Design Requirements

None provided.

### FR Coverage Map

{{requirements_coverage_map}}

## Epic List

### Epic 1: Authentication & Onboarding
Users can create accounts, verify email ownership, and view their profile.
**FRs covered:** FR1, FR6, FR7

### Epic 2: Login & Session Management
Users can authenticate and maintain sessions using short-lived access tokens and refresh tokens.
**FRs covered:** FR2, FR3, FR4

### Epic 3: Account Recovery
Users can securely request a password reset and update their credentials.
**FRs covered:** FR5

### Epic 4: Infrastructure, Security & Observability
Platform-level concerns required to operate the auth service (env validation, migrations, email provider, logging).
**FRs covered:** NFR1, NFR4, additional requirements

_Generated from PRD and Architecture during step-01 extraction._

## FR Coverage Map

FR1: Epic 1 - Signup endpoint, validation, create user record
FR2: Epic 2 - Login endpoint, credential verification
FR3: Epic 2 - JWT generation and validation middleware
FR4: Epic 2 - Refresh token persistence, rotation, revocation
FR5: Epic 3 - Password reset request and confirm flows
FR6: Epic 1 - Email verification token generation and verification
FR7: Epic 1 - Protected `GET /me` endpoint

