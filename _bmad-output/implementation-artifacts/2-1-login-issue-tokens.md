---
title: "Login — issue tokens"
story_key: 2-1-login-issue-tokens
status: completed
---

## Story 2-1: Login — issue tokens

As a returning user,
I want to login with my credentials and receive access and refresh tokens,
So that I can maintain a session without re-entering credentials frequently.

### Acceptance Criteria
- POST /auth/login with valid credentials returns 200 with `{ token, user }` and a refresh token.
- Invalid credentials return 401.

### Tasks / Subtasks
- [x] Verify credentials against `AuthUser` and `passwordHash`.
- [x] Issue JWT access token and persistent refresh token (store hashed token in DB).
- [x] Add tests for valid and invalid login attempts.

### Dev Notes

### File List
- src/routes/auth.js

### Change Log
- 2026-04-13: Login/token issuance implemented and unit-tested.

### Dev Agent Record
