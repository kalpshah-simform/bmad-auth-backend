---
title: "Get current user"
story_key: 1-3-get-current-user
status: completed
---

## Story 1-3: Get current user

As an authenticated user,
I want to retrieve my current user profile via `GET /me`,
So that the client can display account information.

### Acceptance Criteria
- `GET /me` returns 200 with the user payload when a valid JWT is provided.
- Missing or invalid token returns 401 with consistent error shape.

### Tasks / Subtasks
- [x] Ensure JWT middleware attaches `req.user` with minimal claims.
- [x] Return user payload without sensitive fields (no `passwordHash`).
- [x] Add tests for authenticated and unauthenticated requests.

### Dev Notes

### File List
- src/index.js
- src/middleware/auth.js

### Change Log
- 2026-04-13: Marked tasks completed — middleware attaches `req.user`, `GET /me` verified.

### Dev Agent Record
