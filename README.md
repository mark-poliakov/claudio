# Online Audio Editor

## Main features

- storing projects in cloud
- importing or exporting audiofiles
- editing audio: crop, apply effects, etc.

## Technical Stack

- _Frontend_: React (Vite, TypeScript), Web Audio API, wavesurfer.js, Tone.js
- _Backend_: NestJS
- _Cloud_: Cloudflare R2

## How to run when developing

- `npm run dev` in root directory
- `npm run dev` in `frontend` directory for running frontend only
- `npm run start:dev` in `backend` directory for running backend only

**For frontend it is required to have some audio file in `public` folder in order to test the audio player**