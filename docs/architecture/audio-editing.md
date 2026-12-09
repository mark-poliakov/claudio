# Concept and implementation of audio editing

## Editing implementation

The editor preserves the imported or recorded source file unchanged. It stores
edits as ordered operations and replays those operations from the source for
playback and export. The current rendered `AudioBuffer` is transient; it is not
the project source and is not stored in the edit history.

## Normalization

**Purpose:** Raise or lower the audio so that the highest absolute sample
reaches a chosen peak level. It is useful for making an audio segment reach a
consistent peak target before export.

**Implementation:** The renderer scans one or all selected channels for the
maximum sample magnitude, calculates a gain from the requested dB target, and
applies that gain. For a selected region, samples outside that range are copied
unchanged. The operation is stored as a `normalize` edit operation with scope,
target peak and optional region, then replayed from the original source.

**Parameters:**

- Target peak: -10 dB to +10 dB, default -1 dB.
- Scope: all audio or selected region.

Normalization raises quiet audio but is not loudness normalization; it does not
measure perceived loudness. A positive target can exceed full scale and clip on
integer-format export, so the common safe default is below 0 dB.

## Compression

**Purpose:** Reduce dynamic range by attenuating signal above a threshold.
Compression helps tame peaks and make level differences less pronounced. It is
different from normalization: compression changes level dynamically over time
rather than applying one fixed gain to the whole selected range.

**Implementation:** The renderer uses Tone.js `Compressor` in an offline Tone
context, feeding a Tone.js `Player` with the source buffer. For region scope,
only the selected samples are rendered through the compressor and copied back
into the otherwise unchanged buffer. The operation is stored as a `compressor`
edit with settings and optional region, then replayed after prior operations.

**Parameters:**

- Threshold: -100 dB to 0 dB, default -24 dB.
- Ratio: 1:1 to 20:1, default 4:1.
- Attack: 0 to 1 second, default 0.003 seconds.
- Release: 0 to 1 second, default 0.25 seconds.
- Knee: 0 to 40 dB, default 30 dB.
- Scope: all audio or selected region.

Only normalization and compression are provided as effects currently. The
settings are persisted in the project edit operation, so a saved project
reproduces the same processing sequence.