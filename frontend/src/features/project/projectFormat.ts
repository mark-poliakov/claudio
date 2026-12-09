import { audioBufferToWavBlob } from '../../AudioEditor/helpers/helpers';

export const PROJECT_FORMAT_ID = 'claudio-project';
export const PROJECT_FORMAT_VERSION = 1;
export const MAX_AUDIO_FILE_SIZE = 50 * 1024 * 1024;

export interface ProjectSnapshot {
  magic: typeof PROJECT_FORMAT_ID;
  version: typeof PROJECT_FORMAT_VERSION;
  name: string;
  createdAt: string;
  updatedAt: string;
  editor: {
    currentTime: number;
  };
  audio: {
    encoding: 'wav-pcm';
    mimeType: 'audio/wav';
    base64: string;
  };
  history: {
    undo: string[];
    redo: string[];
  };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read project audio'));
        return;
      }
      resolve(result.split(',')[1] ?? '');
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read project audio'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'audio/wav' });
}

export async function createProjectSnapshot(
  name: string,
  currentBuffer: AudioBuffer,
  undoStack: (AudioBuffer | null)[],
  redoStack: (AudioBuffer | null)[],
  currentTime: number,
): Promise<ProjectSnapshot> {
  const now = new Date().toISOString();
  const encode = async (buffer: AudioBuffer | null) =>
    buffer ? blobToBase64(audioBufferToWavBlob(buffer)) : null;

  const undo = (await Promise.all(undoStack.map(encode))).filter(
    (value): value is string => value !== null,
  );
  const redo = (await Promise.all(redoStack.map(encode))).filter(
    (value): value is string => value !== null,
  );

  return {
    magic: PROJECT_FORMAT_ID,
    version: PROJECT_FORMAT_VERSION,
    name,
    createdAt: now,
    updatedAt: now,
    editor: { currentTime },
    audio: {
      encoding: 'wav-pcm',
      mimeType: 'audio/wav',
      base64: await blobToBase64(audioBufferToWavBlob(currentBuffer)),
    },
    history: { undo, redo },
  };
}

export function serializeProject(snapshot: ProjectSnapshot): Blob {
  return new Blob([JSON.stringify(snapshot)], { type: 'application/vnd.claudio+json' });
}

export async function parseProjectFile(file: Blob): Promise<ProjectSnapshot> {
  const text = await file.text();
  let value: unknown;
  try {
    value = JSON.parse(text);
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
    !snapshot.audio ||
    typeof snapshot.audio.base64 !== 'string'
  ) {
    throw new Error('Unsupported or invalid Claudio project format');
  }
  return snapshot as ProjectSnapshot;
}

export async function decodeProjectAudio(
  snapshot: ProjectSnapshot,
): Promise<{ current: AudioBuffer; undo: AudioBuffer[]; redo: AudioBuffer[] }> {
  const decodeOne = async (base64: string) => {
    const blob = base64ToBlob(base64);
    return new AudioContext().decodeAudioData(await blob.arrayBuffer());
  };
  const [current, undo, redo] = await Promise.all([
    decodeOne(snapshot.audio.base64),
    Promise.all((snapshot.history?.undo ?? []).map(decodeOne)),
    Promise.all((snapshot.history?.redo ?? []).map(decodeOne)),
  ]);
  return { current, undo, redo };
}
