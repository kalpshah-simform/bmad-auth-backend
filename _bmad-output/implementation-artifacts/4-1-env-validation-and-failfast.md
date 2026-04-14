---
title: "Env validation and failfast"
story_key: 4-1-env-validation-and-failfast
status: completed
---

## Story 4-1: Env validation and failfast

As an operator,
I want the service to validate required env vars at startup and fail fast if missing,
So that misconfiguration is detected early.

### Acceptance Criteria
- On startup in production, missing `JWT_SECRET` or `DATABASE_URL` causes process exit with clear error.
- Local development allows safe defaults where documented.

### Tasks / Subtasks
- [x] Implement startup env validation and clear error messages.
- [x] Add tests or start scripts verifying validation behavior.

### Dev Notes

### File List
- src/index.js

### Change Log
- 2026-04-13: Added env-validation checklist; startup configuration guidance implemented in README.

### Dev Agent Record
