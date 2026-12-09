# Proposed application success metrics

Metrics should be collected only as privacy-conscious aggregates. Do not send
audio samples, project names, file names, email addresses or other project
contents as analytics properties.

## 1. First successful playback

- **Purpose:** Measure how often new sessions reach the first meaningful
  listening moment.
- **How to measure:** Count sessions where a user imports or records audio and
  starts playback within the same session; divide by sessions that begin an
  import or recording.
- **Why useful:** Identifies friction in getting audio into the editor and
  validates the empty-state onboarding.

## 2. Editing task completion rate

- **Purpose:** Measure whether users can complete a basic edit workflow.
- **How to measure:** Among sessions that create at least one edit operation,
  measure the percentage that subsequently exports audio or saves a project.
- **Why useful:** A high rate suggests core editing and recovery workflows work;
  a drop may indicate confusing controls or processing errors.

## 3. Project recovery success

- **Purpose:** Verify that saved work can be resumed.
- **How to measure:** Aggregate successful local/cloud project loads divided by
  attempted loads, grouped only by error category and storage path.
- **Why useful:** Project persistence is essential to continued editing and
  this highlights corruption, codec or storage integration failures.

## 4. Edit rendering responsiveness

- **Purpose:** Keep preview and export rendering usable.
- **How to measure:** Record aggregate render duration buckets (for example
  under 1 s, 1–5 s, over 5 s) by operation type and coarse audio-duration
  bucket; do not record the audio itself.
- **Why useful:** Detects when operation replay or offline compression becomes
  too slow as projects grow.

## 5. Workflow error rate

- **Purpose:** Find failures that block the main user tasks.
- **How to measure:** Count import, edit-render, export, auth and cloud-save/load
  failures per corresponding attempt, categorized by stable error code or
  class rather than raw user input.
- **Why useful:** Prioritizes reliability improvements and indicates whether
  releases introduce regressions.

## Collection guidance

The current frontend does not send analytics events. If instrumentation is
introduced, provide a clear notice and opt-in where appropriate, keep data
aggregated, set a retention period and never include audio/project content or
account identifiers in analytics payloads.