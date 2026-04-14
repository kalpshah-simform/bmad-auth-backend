---
title: "Logout — revoke session"
story_key: 2-4-logout
status: completed
---

## Story 2-4: Logout — revoke session

As an authenticated user,
I want to log out and invalidate my session/refresh token,
So that my session cannot be reused on this device.

### Acceptance Criteria
- POST /auth/forgot-password (note: unrelated) — see other stories.
- POST /auth/logout with refresh token (or cookie) revokes the refresh token and returns 200.
- Subsequent use of revoked refresh tokens is rejected with 401.

### Tasks / Subtasks
- [x] Add `POST /auth/logout` endpoint that accepts a refresh token or reads the HTTP-only cookie.
- [x] Persist revocation by setting `revokedAt` on the corresponding `RefreshToken` record.
- [x] Add unit tests for successful logout and attempting to reuse a revoked token.

### Dev Notes
- Endpoint should accept tokens from request body or cookie; prefer HTTP-only Secure cookie for browsers.
- Reuse detection logic already implemented in refresh rotation will cover reuse cases; ensure logout marks token revoked.

### File List
- src/routes/auth.js

### Change Log
- 2026-04-13: Implemented `POST /auth/logout` endpoint, added unit tests `test/logout.test.js`, and updated `src/routes/auth.js` to revoke refresh tokens.
- 2026-04-13: Marked story as completed after implementing endpoint and tests.

### Dev Agent Record
- Implemented logout endpoint and tests. Files changed: `src/routes/auth.js`, `test/logout.test.js`, `_bmad-output/implementation-artifacts/2-4-logout.md`.
