import * as Tone from 'tone';

export function insertSilence(
  source: AudioBuffer,
  atSeconds: number,
  durationSeconds: number,
): AudioBuffer {
  if (durationSeconds <= 0) {
    throw new Error('Silence duration must be greater than zero');
  }
  console.log(source);
  const sourceSampleRate = source.sampleRate;
  const atSample = Math.min(source.length, Math.max(0, Math.round(atSeconds * sourceSampleRate)));
  const silenceSamples = Math.round(durationSeconds * sourceSampleRate);
  const newLength = source.length + silenceSamples;

  const ctx = Tone.getContext().rawContext as AudioContext;
  const out = ctx.createBuffer(source.numberOfChannels, newLength, sourceSampleRate);

  for (let channel = 0; channel< source.numberOfChannels; channel++) {
    const src = source.getChannelData(channel);
    const dst = out.getChannelData(channel);
    dst.set(src.subarray(0, atSample), 0);
    dst.set(src.subarray(atSample), atSample + silenceSamples);
  }
  console.log(out);
  return out;
}