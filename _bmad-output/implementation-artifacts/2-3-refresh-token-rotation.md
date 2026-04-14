---
title: "Refresh token rotation"
story_key: 2-3-refresh-token-rotation
status: completed
---

## Story 2-3: Refresh token rotation

As a security-conscious developer,
I want refresh tokens to be rotated and stored hashed in DB,
So that token replay attacks are mitigated and tokens can be revoked.

### Acceptance Criteria
- Refresh tokens are persisted as hashed `tokenHash` in DB.
- Using a refresh token rotates it (issue new refresh + invalidate old).
- Compromised or reused refresh tokens are detected and cause revocation.

### Tasks / Subtasks
- [x] Implement `RefreshToken` persistence logic (hash stored token).
- [x] Implement refresh endpoint to rotate tokens.
- [x] Add tests for rotation and reuse-detection.

### Dev Notes

### File List
- src/routes/auth.js
- src/services/token.js

### Change Log
- 2026-04-13: Refresh token rotation implemented with reuse-detection; tests added.

### Dev Agent Record
