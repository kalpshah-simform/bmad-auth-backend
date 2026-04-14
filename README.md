# BMAD Auth Backend (Node + Prisma)

Minimal authentication backend using Node.js, Express and Prisma.

Quick start

1. Copy `.env.example` to `.env` and update values.

2. Install dependencies:

```bash
npm install
```

3. Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Start the dev server:

```bash
npm run dev
```

Endpoints

- `POST /auth/register` { email, password, name? } -> { token, user }
- `POST /auth/login` { email, password } -> { token, user }
- `GET /me` (Authorization: Bearer <token>) -> current user payload

Notes

- Update `JWT_SECRET` in `.env` before production.

Environment and Migrations

- Create `.env` from `.env.example` and set required values.

- Required environment variables:
	- `DATABASE_URL` — Postgres connection string, e.g. `postgresql://user:pass@localhost:5432/dbname`.
	- `DIRECT_URL` — Optional direct DB URL used by Prisma proxies.
	- `JWT_SECRET` — Secret used to sign JWTs.
	- `PORT` — Server port (optional, default `3000`).

- Migrations and local DB push:

```bash
npm install
npx prisma generate
# For local development (creates migration and updates DB):
npx prisma migrate dev --name init
# Or push schema directly (useful in CI or when migrations are managed elsewhere):
npx prisma db push
npm run dev
```

- CI: A GitHub Actions workflow is provided that starts an ephemeral Postgres service, applies the Prisma schema via `prisma db push`, and runs the test suite including integration tests.
