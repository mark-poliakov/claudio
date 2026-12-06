import * as Tone from 'tone';

export async function removeRegion(
  source: AudioBuffer,
  region: { start: number, end: number },
): Promise<AudioBuffer> {
  const sourceSampleRate = source.sampleRate;
  const startSample = Math.max(0, Math.floor(region.start * sourceSampleRate));
  const endSample = Math.min(source.length, Math.floor(region.end * sourceSampleRate));

  const keepBefore = startSample;
  const keepAfter = source.length - endSample;
  const newLength = keepBefore + keepAfter;

  if (newLength === 0) {
    throw new Error('Cannot remove the entire audio');
  }

  const ctx = Tone.getContext().rawContext as AudioContext;
  const out = ctx.createBuffer(source.numberOfChannels, newLength, sourceSampleRate);

  for (let channel = 0; channel < source.numberOfChannels; channel++) {
    const src = source.getChannelData(channel);
    const dst = out.getChannelData(channel);
    dst.set(src.subarray(0, keepBefore), 0);
    dst.set(src.subarray(endSample), keepBefore);
  }

  return out;
}