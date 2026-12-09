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

### Technical Stacak and Architecture outline

- React with TypeScript (Vite tool)
- Redux toolkit for state managing
- Single page application, no routing, design is minimalistic (no overloading with countless buttons, options and effects)
- Feature-based structure should be maintained, so that, for example, changing decoding and encoding happens at one place

### Requirements for Frontend

- no sign in is required for using main features of the audio editor (all features except ones related to the cloud)
- only if a user wants to use the cloud (load a project from it, store a project there) they should sign in (or sign up)
- single format for storing projects should be designed and allow users to:
  - load project (either from a computer or the cloud) and resume editing audio with progress recreated
  - save project (either on a computer or in the cloud) and later be able to load it without data losses
- modals are core component of the application, they should be generalized so that different features requiring modals are easy to implement
- sign in and sign up should happen in a modal window
- applying effects should happen in a modal window
- managing cloud (storing projects, loading them) should happen in a modal window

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
