# Third-iteration issues, suggestions, and concerns

## 1. Empty waveform previously had no instructional state

**Issue:** The waveform wrapper depended on loaded content for its height and
allowed a drag to create a one-pixel region when no audio was available.

**Why it is an issue:** The editor appeared broken to first-time users and an
empty selection could enable controls with no useful target.

**Solution:** The waveform has a fixed-height wrapper with a centered empty
message. Drag selection is enabled only while the editor has a decoded audio
buffer, and near-zero selections are rejected.

## 2. Signup password could not be confirmed

**Issue:** Registration sent the password without a confirmation step, while
form errors were not explicit for every local validation failure.

**Why it is an issue:** Users could accidentally create an account with a typo
and might not know why authentication was rejected.

**Solution:** Signup now asks for confirmation, validates matching passwords
before the API request and presents local or server validation feedback in the
form. Sign-in failures are also visible.

## 3. Modal opening clicks could trigger unintended actions

**Issue:** A click that opened a modal could land on a control in the modal or
the backdrop, closing or submitting it immediately.

**Why it is an issue:** This is especially likely for rapid double-clicks and
causes confusing or destructive transitions.

**Solution:** A single shared `MODAL_CLICK_GUARD_MS` constant blocks modal
backdrop and control clicks for 500 ms after mount. Keyboard Escape remains
available.

## 4. Effects were limited to normalization

**Issue:** Only peak normalization was represented by the edit format and UI.

**Why it is an issue:** It offered no dynamic-range control for audio with
isolated peaks or large level changes.

**Solution:** Added a parameterized Tone.js Compressor operation with global
and region scopes. The operation is serialized and replayed like other edits.
Offline compression can be CPU-intensive for long, high-sample-rate sources;
future work may need a worker or progress reporting.

## 5. Effect semantics and export trade-offs

**Issue:** Normalization and compression both affect loudness but have
different signal behavior; positive normalization targets may exceed full scale.

**Why it is an issue:** Users can misinterpret normalization as loudness
normalization or unintentionally clip on integer export.

**Solution:** Added user-facing descriptions in the audio-editing architecture
document. The UI constrains normalization values and defaults to -1 dB. A future
iteration could add a true LUFS loudness normalizer and clipping preview.

## 6. Success metrics require privacy care

**Issue:** Useful success metrics could be collected from audio workflows, but
audio contents and source filenames are sensitive.

**Why it is an issue:** Capturing media or user-identifying details is not
necessary to measure product usage and would increase privacy risk.

**Solution:** The proposed metrics document uses aggregate counts, durations
and error categories only. Any production analytics should be opt-in,
documented, and avoid sending audio, filenames, email addresses or project
contents.