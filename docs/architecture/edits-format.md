# Edit Operations Format

## Purpose

Claudio stores edits as declarative operations rather than edited `AudioBuffer`
objects or intermediate PCM WAV files. Operations are JSON-safe and can be
stored in project files, undo/redo stacks and future server APIs.

All positions and durations use seconds. Every operation has a unique `id` and
an operation-specific `type`.

## Insert silence

```json
{
  "id": "operation-uuid",
  "type": "insert-silence",
  "atSeconds": 12.25,
  "durationSeconds": 2
}
```

Validation:

- `atSeconds` is finite and is clamped to the timeline when rendered.
- `durationSeconds` is greater than zero and at most 120 seconds.

## Remove region

```json
{
  "id": "operation-uuid",
  "type": "remove-region",
  "start": 5,
  "end": 8.5
}
```

Validation:

- `start` and `end` are finite and measured in seconds.
- `end` must be greater than `start`.
- The operation must not remove the entire source timeline.

## Normalize

Normalize all audio:

```json
{
  "id": "operation-uuid",
  "type": "normalize",
  "scope": "all",
  "targetPeakDb": -1
}
```

Normalize a fragment:

```json
{
  "id": "operation-uuid",
  "type": "normalize",
  "scope": "region",
  "targetPeakDb": -1,
  "region": {
    "start": 3,
    "end": 7
  }
}
```

Validation:

- `targetPeakDb` is finite.
- UI values are limited to -10 dB to +10 dB.
- `scope: "region"` requires `region`.
- Region boundaries are finite and `end` must exceed `start`.

## Replay rules

Operations are replayed in array order:

1. Decode the original source once.
2. Apply the first operation to the resulting `AudioBuffer`.
3. Apply each following operation to the result of the previous operation.
4. Use the final buffer for WaveSurfer or export rendering.

Undo removes the last applied operation. Redo appends the removed operation
back onto the applied array. New edits clear `history.redo`. This behavior gives
undo/redo without storing intermediate buffers.