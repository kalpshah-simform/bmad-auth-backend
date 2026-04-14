---
stepsCompleted:
  - step-01-init
inputDocuments:
  - _bmad-output/project-context.md
workflowType: 'prd'

---

# Product Requirements Document - bmad-auth-backend

**Author:** Kalp
**Date:** 2026-04-13

## Overview

This PRD describes an authentication backend providing signup, login, JWT access tokens, refresh tokens, password reset, and email verification flows.

## Goals

- Provide secure user authentication and session management for client applications.
- Support JWT access tokens with short expiry and refresh tokens for long-lived sessions.
- Provide robust password reset and email verification to ensure account ownership.

## Scope

- Signup (email, password, optional name)
- Login (email + password)
- JWT access tokens and refresh tokens
- Password reset via email with single-use tokens
- Email verification after signup
- Basic user management endpoints (get current user)
