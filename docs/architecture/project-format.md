# Claudio Project Format

## Overview

Claudio project files use the `.claudio` extension and contain one UTF-8 JSON
document. The media is embedded in the document, so no external sample or audio
file is required after loading. The MIME type is
`application/vnd.claudio+json`.

## Root schema (version 1)

```json
{
  "magic": "claudio-project",
  "version": 1,
  "name": "Project name",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "editor": {
    "currentTime": 12.5
  },
  "audio": {
    "encoding": "wav-pcm",
    "mimeType": "audio/wav",
    "base64": "<base64-encoded PCM WAV>"
  },
  "history": {
    "undo": ["<base64-encoded PCM WAV>", "..."],
    "redo": ["<base64-encoded PCM WAV>", "..."]
  }
}
```

## Validation rules

- `magic` must equal `claudio-project`.
- `version` must equal `1`.
- `audio.encoding` must be `wav-pcm`.
- `audio.base64` must decode to a valid WAV blob.
- Unknown future fields must be ignored.
- Unsupported versions must be rejected instead of partially loaded.

## Editing state

The current audio buffer is stored as 16-bit PCM WAV. Undo and redo states are
stored as snapshots, recreating edit history as well as the current result.
The playhead position is stored in seconds. Region selection is intentionally
not persisted in version 1 because it is transient UI state.

## Local and cloud storage

Local save downloads one self-contained `.claudio` file. Local load validates
and decodes the file before hydrating the editor. Cloud save uploads the same
document through the backend presigned upload URL. Cloud load downloads it
through the backend presigned download URL.
