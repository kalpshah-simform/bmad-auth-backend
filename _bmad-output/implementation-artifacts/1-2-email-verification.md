---
title: "Email verification"
story_key: 1-2-email-verification
status: completed
---

## Story 1-2: Email verification

As a new user,
I want to verify my email after signup,
So that the system confirms ownership of my email address.

### Acceptance Criteria
- A verification token is sent to user email after signup.
- GET/POST /auth/verify?token=<token> validates token and activates account.
- Expired or invalid tokens return 400/401 with consistent error shape.

### Tasks / Subtasks
- [ ] Persist verification token with expiry.
- [ ] Implement verification endpoint to activate account.
- [ ] Add tests for valid, expired, and invalid tokens.
### Tasks / Subtasks
- [x] Persist verification token with expiry.
- [x] Implement verification endpoint to activate account.
- [x] Add tests for valid, expired, and invalid tokens.

### Dev Notes
- Token storage can reuse `VerificationToken` Prisma model in schema.

### File List
- src/routes/auth.js (verification handler)

### Change Log
- 2026-04-13: Marked tasks completed — verification token persistence, `POST /auth/verify` endpoint implemented, and unit tests added (`test/verification.test.js`).

### Dev Agent Record
