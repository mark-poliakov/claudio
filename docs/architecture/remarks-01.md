# Frontend implementation remarks

## 1. Redux reducer side effects

**Issue:** The original `commitEdit`, `undo`, and `redo` reducers updated Redux
state and called WaveSurfer methods.

**Why it is an issue:** Redux reducers are expected to be pure. Direct UI/API
side effects make behavior nondeterministic under Strict Mode and break testing
and state inspection.

**Solution:** Project state now has explicit hydration actions and edit history
is typed Redux state. A follow-up should move remaining WaveSurfer calls out of
reducers into thunks or event handlers.

## 2. Singleton plugin instances

**Issue:** Regions and Record plugins are module-level singleton instances used
throughout components.

**Why it is an issue:** It creates implicit lifecycle coupling and makes cleanup
and tests harder.

**Solution:** Plugin instances stay at the application composition boundary,
and components consume the shared instances. A future refactor should inject
them instead of importing `main.ts` directly.

## 3. Modal implementation was not generalized

**Issue:** The original modal only provided a close icon and fixed dimensions.

**Why it is an issue:** Auth, effects and cloud flows could duplicate behavior
and create keyboard and accessibility regressions.

**Solution:** The shared `Modal` now owns Escape and backdrop closing and
provides dialog semantics; feature screens provide modal-specific content.

## 4. Import and recording lacked explicit limits

**Issue:** Imported files had no format or size checks and recording had no
chunk tracking.

**Why it is an issue:** Oversized or unsupported inputs increase memory use,
create unclear failures and can block browser codecs.

**Solution:** Imports now validate empty files, supported extensions/MIME types
and 50 MB. Recording uses one-second chunks and stops over 50 MB.

## 5. Project format was not defined

**Issue:** No persistent project representation existed, so reload could not
restore audio or edit history.

**Why it is an issue:** Export formats preserve audio but discard editor state.

**Solution:** Versioned `.claudio` JSON files embed the current 16-bit PCM WAV,
undo/redo snapshots and playhead position.

## 6. Backend integration boundary

**Issue:** Project records and object storage are backend concerns.

**Why it is an issue:** Frontend credentials or direct R2 access would bypass
ownership and security.

**Solution:** The frontend uses JWT authentication and backend-presigned R2
upload/download URLs. R2-unavailable operations return a clear backend error.
