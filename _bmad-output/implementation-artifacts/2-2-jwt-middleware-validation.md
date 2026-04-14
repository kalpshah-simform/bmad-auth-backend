---
title: "JWT middleware validation"
story_key: 2-2-jwt-middleware-validation
status: completed
---

## Story 2-2: JWT middleware validation

As a developer,
I want a robust middleware that validates JWTs and attaches `req.user`,
So that protected routes can rely on authenticated user context.

### Acceptance Criteria
- Middleware verifies token signature and expiration.
- On success, `req.user` contains minimal claims; on failure return 401.

### Tasks / Subtasks
- [x] Harden `src/middleware/auth.js` to use `JWT_SECRET` and consistent error responses.
- [x] Add tests for expired, invalid, and valid tokens.

### Dev Notes

### File List
- src/middleware/auth.js

### Change Log
- 2026-04-13: JWT middleware implemented and unit-tested; attaches `req.user` on valid tokens.

### Dev Agent Record
