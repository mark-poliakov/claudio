# Frontend implementation specification

## Status

The React and TypeScript frontend provides the guest editor and modal-based
workflow. Cloud features require the NestJS API, JWT authentication and R2
configuration described in `spec-backend.md`.

## Implemented features

- WaveSurfer waveform playback and playhead navigation.
- Audio import with empty-file, format and 50 MB validation.
- Microphone recording with a 50 MB chunk limit and stop behavior.
- Region selection for fragment operations.
- Insert silence at the playhead.
- Remove a selected audio fragment.
- Normalize all audio or only the selected fragment.
- Compress all audio or only the selected fragment with configurable settings.
- Undo and redo edit history.
- WAV and MP3 export.
- Local `.claudio` project save/load.
- Cloud project list/save/load behind JWT authentication.
- Sign-in and registration modals.
- Generalized modal close, backdrop and Escape behavior.
- Non-destructive editing with original source and ordered edit operations.
- Undo/redo operation stacks instead of intermediate AudioBuffer snapshots.
- Replay-based playback/export for edited timelines.
- Normalization and Tone.js compressor effects persist as non-destructive
  operations and can target all audio or a selected region.
- Header modals for import, local project save/load and application overview.
- Fixed-size empty waveform state, with region selection disabled until audio is loaded.
- Signup confirmation and visible sign-in/sign-up validation messages.
- A shared 500 ms modal opening click guard.

## State and architecture

- Redux Toolkit owns the current buffer, selected region and undo/redo stacks.
- WaveSurfer owns playback and waveform rendering.
- Audio decoding and WAV encoding are centralized in frontend helpers.
- The `.claudio` format is implemented in
  `src/features/project/projectFormat.ts`.
- Standardized edit operations are defined in
  `src/features/project/editOperations.ts` and
  `docs/architecture/edits-format.md`.
- Backend communication is centralized in
  `src/app/api.ts`.

## Known constraints

- Cloud operations use `http://localhost:3000`; configuration must be changed
  or proxied before deployment.
- R2 save/load depends on backend R2 environment variables.
- MediaRecorder and audio codec support vary by browser.
- Embedded project history can make project files large.
- Base64 project payloads add encoding overhead; source files remain limited to
  50 MB and cloud/backend limits must account for the encoded size.
