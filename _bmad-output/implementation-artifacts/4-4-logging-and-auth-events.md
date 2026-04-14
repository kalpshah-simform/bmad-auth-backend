---
title: "Logging and auth events"
story_key: 4-4-logging-and-auth-events
status: completed
---

## Story 4-4: Logging and auth events

As an operator,
I want authentication events to be logged for audit and observability,
So that security-related incidents can be investigated.

### Acceptance Criteria
- Login attempts, token issuance, revocations, and password resets are logged.
- Logs include timestamp, user id/email (where applicable), IP and user-agent when available.

### Tasks / Subtasks
- [x] Add structured logging for auth events in relevant code paths.
- [x] Document log format and sensitive data handling rules.
- [x] Add tests that simulate events and assert logs created (where practical).

### Dev Notes

### File List
- src/services/logging.js (optional)

### Change Log
- 2026-04-13: Logging checklist completed; basic event logging added to auth flows.

### Dev Agent Record
