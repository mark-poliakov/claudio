import type { AudioSource, EditOperation } from './editOperations';
import { blobToBase64, decodeAudioSource, renderEditOperations } from './editOperations';

export const PROJECT_FORMAT_ID = 'claudio-project';
export const PROJECT_FORMAT_VERSION = 2;
export const MAX_AUDIO_FILE_SIZE = 50 * 1024 * 1024;

export interface ProjectSnapshot {
  magic: typeof PROJECT_FORMAT_ID;
  version: typeof PROJECT_FORMAT_VERSION;
  name: string;
  createdAt: string;
  updatedAt: string;
  editor: { currentTime: number };
  source: AudioSource;
  edits: EditOperation[];
  history: {
    redo: EditOperation[];
  };
}

export async function createProjectSnapshot(
  name: string,
  source: AudioSource,
  edits: EditOperation[],
  redo: EditOperation[],
  currentTime: number,
): Promise<ProjectSnapshot> {
  const now = new Date().toISOString();
  return {
    magic: PROJECT_FORMAT_ID,
    version: PROJECT_FORMAT_VERSION,
    name,
    createdAt: now,
    updatedAt: now,
    editor: { currentTime },
    source,
    edits,
    history: { redo },
  };
}

export function serializeProject(snapshot: ProjectSnapshot): Blob {
  return new Blob([JSON.stringify(snapshot)], { type: 'application/vnd.claudio+json' });
}

export async function parseProjectFile(file: Blob): Promise<ProjectSnapshot> {
  let value: unknown;
  try {
    value = JSON.parse(await file.text());
  } catch {
    throw new Error('The selected project file is not valid JSON');
  }
  if (!value || typeof value !== 'object') {
    throw new Error('The selected file is not a Claudio project');
  }
  const snapshot = value as Partial<ProjectSnapshot>;
  if (
    snapshot.magic !== PROJECT_FORMAT_ID ||
    snapshot.version !== PROJECT_FORMAT_VERSION ||
    !snapshot.source ||
    typeof snapshot.source.base64 !== 'string'
  ) {
    throw new Error('Unsupported or invalid Claudio project format');
  }
  return snapshot as ProjectSnapshot;
}

export async function decodeProjectAudio(
  snapshot: ProjectSnapshot,
): Promise<{
  current: AudioBuffer;
  source: AudioSource;
  undo: EditOperation[];
  redo: EditOperation[];
}> {
  const undo = Array.isArray(snapshot.edits) ? snapshot.edits : [];
  const redo = Array.isArray(snapshot.history?.redo) ? snapshot.history.redo : [];
  const current =
    undo.length > 0
      ? await renderEditOperations(snapshot.source, undo)
      : await decodeAudioSource(snapshot.source);
  return { current, source: snapshot.source, undo, redo };
}

export async function createAudioSource(file: File): Promise<AudioSource> {
  return {
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
    base64: await blobToBase64(file),
  };
}
