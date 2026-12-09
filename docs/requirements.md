# General Application requirements

The application should implement features:

- importing audiofiles (includes validation of formats, file size (currently max 50MB))
- recording audio via microphone (includes validation of size, e.g. when recording exceeds 50MB show a message to user and stop recording)
- exporting audio in different formats (`.wav` and `.mp3`)
- editing audio:
  - inserting silence of certain duration into playhead
  - removing a fragment of audio
  - applying effects on all audio or on fragment (depends on effect, settings should be available for user)
- saving a project, that tracks all changes, so that later editing can be resumed:
  - saving locally (downloading to a computer)
  - saving in the cloud (requires a created account)
- loading a project, so that editing can be resumed:
  - loading from a computer
  - loading from the cloud (requires a created account)
- sign up, sign in, etc. – managing an account; required for access to the cloud but not obligatory for using the application (editing still can be performed by a guest)

## Backend (for backend developers)

### Techincal Stack and Architecture outline

- Nest.js (modular monolith)
- Prisma 7 as ORM (exactly version 7, ensuring compatibility with Nest and old workflow in terms of generating and migrations)
- PostgreSQL
- all backend running as Docker container, command for running should be listed in docs (also in README.md)

### Requirements for Backend

- Auth with JWT, allows to register and login
- Projects for users, stores links to the cloud (implementation details unknown, for now only cloud provider is known: Cloudflare R2)
- Integration with the cloud (Cloudflare R2)

## Frontend (for frontend developers)

### Technical Stack and Architecture outline

- React with TypeScript (Vite tool)
- Redux toolkit for state managing
- Single page application, no routing, design is minimalistic (no overloading with countless buttons, options and effects)
- Feature-based structure should be maintained, so that, for example, changing decoding and encoding happens at one place

### Requirements for Frontend

#### First iteration

- no sign in is required for using main features of the audio editor (all features except ones related to the cloud)
- only if a user wants to use the cloud (load a project from it, store a project there) they should sign in (or sign up)
- single format for storing projects should be designed and allow users to:
  - load project (either from a computer or the cloud) and resume editing audio with progress recreated
  - save project (either on a computer or in the cloud) and later be able to load it without data losses
- modals are core component of the application, they should be generalized so that different features requiring modals are easy to implement
- sign in and sign up should happen in a modal window
- applying effects should happen in a modal window
- managing cloud (storing projects, loading them) should happen in a modal window

#### Second iteration

- The key decision is non-destructive editing. Don't store the edited audio. Store the original source files plus a description of the edits, and render on playback or export. This gives us undo/redo for free, keeps files small, and lets users re-edit later. Update the `./architecture/project-format.md` file accordingly.
- Thus, undo and redo stacks should not store plain AudioBuffer objects: instead track original (the imported or recorded) audio and all changes in order (in standardized format: document it in `./architecture/edits-format.md` file).
- Applying edits should not cause audio quality issues. Currently, imported '.mp3' file is converted to '.wav' format which results in different tone and the original one permanently lost, this should not happen. New approach of loading AudioBuffer into wavesurfer should be designed, since now original audio should be stored and all changes should be applied one by one on it.
- All buttons in the header should invoke modals. It is a good idea to show title, description and confirmation button for following buttons:
  - 'Імпорт' should invoke modal that describes allowed formats, constraints and inform a user that a file choosing is going to happen, then the dedicated button should do it.
  - 'Зберегти проєкт' should invoke modal that describes what is going to happen (file with '.claudio' extension is going to be downloaded) then the dedicated button should do it.
  - 'Завантажити проєкт' should invoke modal that describes what is going to happen then the dedicated button should do it (similarly to previous bullets).
  - 'Більше' should ivoke modal with an overview of the application in clear to an average (even unexperienced rather) user way.

#### Third iteration

- If the wavesurfer is empty (no audio is loaded), a message for a user should be shown in center of the wavesurfer container (so the container should always be the same size). Also no chosing a region should be available when the wavesurfer is empty (currently one-pixel-sized region can be created and this can confuse a user).
- In sign up form there should be a field for confirming the password, only if two passwords match the data is sent to the server.
- In sign up and sign in forms when validation fails, a message should be shown to a user, so that they can see what's wrong and enter correct data.
- When a modal opens, the clicks (both for buttons and the modal background) should be blocked for 0.5 second (should be a code constant in single place) in order to prevent accidental double-clicks.
- Additional effect should be added: compression (Tone.js 'Compressor'), which allows users to apply both normalization and compression. Documentation should be updated accordingly. No more effects except these two are required for now. Additionally write general information about the two effects in `/docs/architecture/audio-editing.md` (purpose, implementation overview and parameters).
- Propose five different metrics for measuring the application success: title, it's purpose, how to measure, and why it is useful. Document it in `/docs/metrics.md`

## Workflow

### Backend

- `spec-backend.md`: current context, required for tracking development progress, write there required for you info if you are a backend developer

### Frontend

- `spec-frontend.md`: current context for frontend, required for tracking development of the intefrace progess, write there if you are a frontend developer

### General

- `requirements.md`: requirements for the project, *readonly: suggestions, inconsistencies should be in `/architecture` folder in a separate files `remarks-{01}.md`*
- `/architecture.md`: 
  - files `remarks-{01}.md` for suggestions and inconsistencies
  - additional files for describing architecture and the backend (e.g. `modules.md` or `audio-projects-format.md`)
