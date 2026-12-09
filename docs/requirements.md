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

## Backend

### Techincal Stack and Architecture outline

- Nest.js (modular monolith)
- Prisma 7 as ORM (exactly version 7, ensuring compatibility with Nest and old workflow in terms of generating and migrations)
- PostgreSQL
- all backend running as Docker container, command for running should be listed in docs (also in README.md)

### Requirements for Backend

- Auth with JWT, allows to register and login
- Projects for users, stores links to the cloud (implementation details unknown, for now only cloud provider is known: Cloudflare R2)
- Integration with the cloud (Cloudflare R2)

## Workflow

- `spec-backend.md`: current context, required for tracking development progress, write there required for you info
- `requirements.md`: requirements for the project, *readonly: suggestions, inconsistencies should be in `/architecture` folder in a separate files `remarks-{01}.md`*
- `/architecture.md`: 
  - files `remarks-{01}.md` for suggestions and inconsistencies
  - additional files for describing architecture and the backend (e.g. `modules.md` or `audio-projects-format.md`)
