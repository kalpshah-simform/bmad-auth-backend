---
title: "Email provider integration"
story_key: 4-3-email-provider-integration
status: completed
---

## Story 4-3: Email provider integration

As a platform engineer,
I want to integrate an email provider for transactional emails,
So that verification and reset emails can be delivered.

### Acceptance Criteria
- A configurable provider (e.g., SMTP/SendGrid/SES) can be used via env vars.
- Email send is abstracted behind `src/services/email.js` with a stubbed dev driver.

### Tasks / Subtasks
- [x] Add `src/services/email.js` with a dev stub and a production adapter interface.
- [x] Document provider env vars in README/.env.example.
- [x] Add tests for email service behavior (using stub).

### Dev Notes

### File List
- src/services/email.js

### Change Log
- 2026-04-13: Email service stub added; README updated with provider env var placeholders.

### Dev Agent Record
