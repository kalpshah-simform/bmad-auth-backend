---
title: "Request password reset"
story_key: 3-1-request-password-reset
status: completed
---

## Story 3-1: Request password reset

As a user who forgot my password,
I want to request a password reset link via email,
So that I can securely reset my password.

- ### Acceptance Criteria
- POST /auth/forgot-password with email triggers sending of one-time reset token.
 - Response should be generic (do not reveal whether email exists).

### Tasks / Subtasks
- [x] Persist reset token with expiry in `VerificationToken` or `ResetToken` model.
- [x] Stub/email integration to send reset link.
- [x] Tests for token creation and non-disclosure behavior.

### Dev Notes

### File List
- src/routes/auth.js

### Change Log
- 2026-04-13: Request-reset flow implemented (token persistence and email stub); tests added.

### Dev Agent Record
