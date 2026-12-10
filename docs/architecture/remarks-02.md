# Second-iteration implementation remarks

## 1. Project snapshots must not store rendered audio

**Issue:** Iteration-one project files stored a rendered WAV payload and replay
stacks as PCM AudioBuffers.

**Why it is an issue:** It bypasses original MP3/other source quality, increases
file size and does not let users reconfigure edits reliably.

**Solution:** Version 2 stores the original source blob and declarative edit
operations. Playback and export replay operations from the source.

## 2. AudioBuffer objects are not suitable for undo/redo persistence

**Issue:** The Redux edit history stored previous and next AudioBuffers.

**Why it is an issue:** AudioBuffers are browser objects, cannot be serialized,
consume large memory and duplicate intermediate mixes.

**Solution:** Undo/redo stacks contain standardized edit operation objects.
Rendered buffers are temporary caches used after replay.

## 3. Original format preservation depends on browser decoding

**Issue:** Browser codecs do not expose identical decoded samples for every
container and source metadata.

**Why it is an issue:** Users may hear codec-dependent audio and see differences
from a native decoder.

**Solution:** The original source blob is preserved and loaded directly when no
edits exist. It is decoded once for edit replay, while export replays edits
rather than reusing permanently converted project audio.

## 4. Replay changes timeline-relative region effects

**Issue:** Region coordinates can become stale after inserting or removing
audio earlier in the timeline.

**Why it is an issue:** Absolute region seconds may mean a different fragment
after earlier timeline edits.

**Solution:** Operations are replayed in order and region coordinates are
stored at the point of application. Stable source-region tracking would require
a future format enhancement.

## 5. Header actions now require confirmation modals

**Issue:** Import, save and load formerly triggered browser controls or downloads
directly.

**Why it is an issue:** Direct actions give users little context and make header
controls inconsistent with the modal-oriented interface.

**Solution:** Import, save, load and "Більше" now open explanatory modals with
dedicated confirmation or file-selection buttons.

## 6. Cloud size and R2 limits

**Issue:** Preserving original audio and edit history can make project files
larger than the edited export alone.

**Why it is an issue:** R2 or backend limits may reject large projects, and
base64 JSON increases payload size by roughly 33 percent.

**Solution:** Existing 50 MB source/import limits apply. The backend should
enforce object-size and request limits consistently and report them clearly.