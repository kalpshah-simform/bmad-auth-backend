---
title: "Reset password confirm"
story_key: 3-2-reset-password-confirm
status: completed
---

## Story 3-2: Reset password confirm

As a user,
I want to set a new password using the reset token,
So that I can regain account access.

### Acceptance Criteria
- POST /auth/reset-password with token and new password updates stored password hash.
- Token is single-use and expires correctly.

### Tasks / Subtasks
- [x] Verify token validity and expiry.
- [x] Hash new password and update `AuthUser.passwordHash`.
- [x] Invalidate existing refresh tokens for the user (optional security step).
- [x] Add tests for happy path and invalid/expired tokens.

### Dev Notes

### File List
- src/routes/auth.js

### Change Log
- 2026-04-13: Reset-password confirm implemented; password update and refresh-token revocation behavior present and tested.

### Dev Agent Record
