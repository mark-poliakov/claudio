import * as Tone from 'tone';

export async function applyNormalize(
  source: AudioBuffer,
  targetPeakDb = -1,
): Promise<AudioBuffer> {
  let peak = 0;
  for (let channel = 0; channel < source.numberOfChannels; channel++) {
    const data = source.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      const v = Math.abs(data[i]);
      if (v > peak) {
        peak = v;
      }
    }
  }
  if (peak === 0) {
    return source;
  }
  const targetPeak = Tone.dbToGain(targetPeakDb);
  const gain = targetPeak / peak;

  const ctx = Tone.getContext().rawContext as AudioContext;
  const out = ctx.createBuffer(source.numberOfChannels, source.length, source.sampleRate);
  for (let channel = 0; channel < source.numberOfChannels; channel++) {
    const src = source.getChannelData(channel);
    const dst = out.getChannelData(channel);
    for (let i = 0; i < src.length; i++) {
      dst[i] = src[i] * gain;
    }
  }
  return out;
}