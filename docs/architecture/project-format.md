# Claudio Project Format

## Overview

Claudio project files use `.claudio` and the MIME type
`application/vnd.claudio+json`. Version 2 is a JSON document that stores the
original source audio plus ordered edit operations. It does not store a rendered
copy of the edited waveform.

This document is also the cloud upload/download payload.

## Version 2 schema

```json
{
  "magic": "claudio-project",
  "version": 2,
  "name": "Project name",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "editor": {
    "currentTime": 12.5
  },
  "source": {
    "fileName": "recording.mp3",
    "mimeType": "audio/mpeg",
    "size": 1048576,
    "base64": "<original-source-encoded-as-base64>"
  },
  "edits": [
    {
      "id": "unique-operation-id",
      "type": "insert-silence",
      "atSeconds": 10,
      "durationSeconds": 2
    },
    {
      "id": "unique-compressor-id",
      "type": "compressor",
      "scope": "all",
      "settings": {
        "threshold": -24,
        "ratio": 4,
        "attack": 0.003,
        "release": 0.25,
        "knee": 30
      }
    }
  ],
  "history": {
    "redo": []
  }
}
```

## Source audio

`source` contains the exact imported or recorded source blob. MP3, M4A, OGG,
WAV and other browser-supported source formats remain in their original format;
the editor does not convert an MP3 source to WAV as a permanent project change.
PCM WAV is created only as a temporary render for WaveSurfer and export, or as
the output of a WAV export.

## Applied edits

`edits` is the ordered, currently applied operation stack. Operations are
documented in `edits-format.md` and are re-applied from the original source
when playback or export is rendered. This makes the project reusable and allows
undo/redo without storing every intermediate AudioBuffer.

`history.redo` contains operations that were undone and can be reapplied in
stack order. The root `edits` array is not an intermediate rendered buffer:
it is the declarative edit timeline.

## Editor state

Only transient editor state is stored outside the source and edits:

- `editor.currentTime`: playhead position in seconds.
- Undo/redo availability is reconstructed from `edits` and `history.redo`.
- Region selections are intentionally not stored; they are transient UI state.

## Loading

1. Validate `magic`, `version`, source metadata and operation types.
2. Decode the original source directly.
3. Replay `edits` sequentially for playback/export.
4. Restore the playhead to `editor.currentTime`.
5. Restore undo/redo operations.

Unknown fields should be ignored for forward compatibility. Unsupported versions
must be rejected rather than partially rendered.
