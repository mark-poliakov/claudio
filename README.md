# Online Audio Editor

## Main features

- storing projects in cloud
- importing or exporting audiofiles
- editing audio: crop, apply effects, etc.

## Technical Stack

- _Frontend_: React (Vite, TypeScript), Web Audio API, wavesurfer.js, Tone.js
- _Backend_: Nest.js, Prisma7, PostgreSQL
- _Cloud_: Cloudflare R2 (free plan)

## How to run when developing

- `npm run dev` in root directory
- `npm run dev` in `frontend` directory for running frontend only
- `npm run start:dev` in `backend` directory for running backend only

### Running the backend with Docker

```bash
cd backend
docker compose up --build
```

The API listens on `http://localhost:3000`. Copy `backend/.env.example` to
`backend/.env` for local settings. PostgreSQL data is persisted in a Docker
volume. Before the first Docker migration, run:

```bash
npm run db:migrate
```