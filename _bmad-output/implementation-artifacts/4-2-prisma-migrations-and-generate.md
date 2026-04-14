---
title: "Prisma migrations and generate"
story_key: 4-2-prisma-migrations-and-generate
status: completed
---

## Story 4-2: Prisma migrations and generate

As a developer,
I want to ensure Prisma client is generated and migrations are runnable against the chosen DB,
So that application code and schema remain consistent.

### Acceptance Criteria
- `npm run prisma:generate` succeeds locally with `DATABASE_URL` set.
- Migrations can be created and applied for schema changes.

### Tasks / Subtasks
- [x] Document required DB provider and env vars in README/.env.example.
- [x] Run `prisma generate` and add instructions to README.
- [x] Verify migration workflow with chosen DB provider.

### Dev Notes

### File List
- README.md

### Change Log
- 2026-04-13: Documented Prisma generate/migrate steps and added schema; CI scaffold added for DB push/tests.

### Dev Agent Record
