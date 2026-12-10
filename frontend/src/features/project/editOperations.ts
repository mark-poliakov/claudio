import * as Tone from 'tone';
import { applyNormalize, applyNormalizeToRegion } from '../../AudioEditor/edits/applyNormalize';
import { insertSilence } from '../../AudioEditor/edits/insertSilence';
import { removeRegion } from '../../AudioEditor/edits/removeRegion';
import { applyCompression, type CompressorSettings } from '../../AudioEditor/edits/applyCompression';

export type EditOperation =
  | {
      id: string;
      type: 'insert-silence';
      atSeconds: number;
      durationSeconds: number;
    }
  | {
      id: string;
      type: 'remove-region';
      start: number;
      end: number;
    }
  | {
      id: string;
      type: 'normalize';
      targetPeakDb: number;
      scope: 'all' | 'region';
      region?: { start: number; end: number };
    }
  | {
      id: string;
      type: 'compressor';
      settings: CompressorSettings;
      scope: 'all' | 'region';
      region?: { start: number; end: number };
    };

export interface AudioSource {
  fileName: string;
  mimeType: string;
  size: number;
  base64: string;
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read source audio'));
        return;
      }
      resolve(reader.result.split(',')[1] ?? '');
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read source audio'));
    reader.readAsDataURL(blob);
  });
}

export function base64ToBlob(source: AudioSource): Blob {
  const binary = atob(source.base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: source.mimeType || 'application/octet-stream' });
}

export async function decodeAudioSource(source: AudioSource): Promise<AudioBuffer> {
  const context = Tone.getContext().rawContext as AudioContext;
  const bytes = await base64ToBlob(source).arrayBuffer();
  return context.decodeAudioData(bytes);
}

export async function renderEditOperations(
  source: AudioSource,
  operations: EditOperation[],
): Promise<AudioBuffer> {
  let buffer = await decodeAudioSource(source);
  for (const operation of operations) {
    if (operation.type === 'insert-silence') {
      buffer = insertSilence(buffer, operation.atSeconds, operation.durationSeconds);
    } else if (operation.type === 'remove-region') {
      buffer = await removeRegion(buffer, {
        start: operation.start,
        end: operation.end,
      });
    } else if (operation.type === 'normalize') {
      buffer =
        operation.scope === 'region' && operation.region
          ? await applyNormalizeToRegion(buffer, operation.region, operation.targetPeakDb)
          : await applyNormalize(buffer, operation.targetPeakDb);
    } else if (operation.type === 'compressor') {
      buffer = await applyCompression(
        buffer,
        operation.settings,
        operation.scope === 'region' ? operation.region : undefined,
      );
    }
  }
  return buffer;
}
