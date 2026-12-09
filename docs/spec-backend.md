# Backend implementation specification

## Status

The initial NestJS modular-monolith backend is implemented. It uses Prisma 7
with the PostgreSQL driver adapter and Cloudflare R2 for project object storage.
An in-memory repository is used when `DATABASE_URL` is absent so that the API
can be started and tested locally without PostgreSQL.

## Modules

- `AuthModule`: registration, login, current-user lookup, JWT verification.
- `ProjectsModule`: project CRUD scoped to the authenticated owner.
- `PrismaService`: optional Prisma 7 PostgreSQL client lifecycle.
- `HealthController`: process and integration configuration status.

## API

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /projects`
- `GET /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id`
- `POST /projects/:id/storage/upload-url`
- `POST /projects/:id/storage/download-url`

Protected endpoints require `Authorization: Bearer <accessToken>`.

## Persistence

Prisma models are in `backend/prisma/schema.prisma`:

- `User`: email, password hash, optional name, projects.
- `Project`: name, optional description, optional R2 storage key, owner.

The database is PostgreSQL in Docker. `DATABASE_URL` is required by Prisma CLI
commands and enables the real repository at application runtime.

## Cloudflare R2

Project upload and download URLs are short-lived S3-compatible presigned URLs.
R2 configuration uses `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`,
`R2_SECRET_ACCESS_KEY`, and `R2_BUCKET`. Missing R2 configuration returns
`503 Service Unavailable`.

## Security and validation

- Passwords use bcrypt with cost 12.
- JWTs are signed with `JWT_SECRET`; expiry defaults to `1h`.
- All request bodies use global whitelist and forbidden-property validation.
- Project operations verify the JWT subject owns the project.

## Local commands

```bash
cd backend
npm install
npm run db:generate
npm run db:migrate
npm run start:dev
```