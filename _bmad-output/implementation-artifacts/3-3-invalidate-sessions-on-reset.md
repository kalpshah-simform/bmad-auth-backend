---
title: "Invalidate sessions on reset"
story_key: 3-3-invalidate-sessions-on-reset
status: completed
---

## Story 3-3: Invalidate sessions on password reset

As a security measure,
I want all existing refresh tokens to be revoked when a password is reset,
So that stolen tokens cannot be used after a credential change.

### Acceptance Criteria
- After successful password reset, associated refresh tokens are marked revoked.
- Attempts to use revoked refresh tokens are rejected.

### Tasks / Subtasks
- [x] Implement token revocation by marking `revokedAt` on RefreshToken records.
- [x] Add checks on refresh endpoint to reject revoked tokens.
- [x] Tests for revocation and rejected refresh attempts.

### Dev Notes

### File List
- src/routes/auth.js
- src/services/token.js

### Change Log
- 2026-04-13: Implemented refresh token revocation on password reset and checks to reject revoked tokens.

### Dev Agent Record
