import * as Tone from 'tone';

export interface CompressorSettings {
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  knee: number;
}

const DEFAULT_COMPRESSOR_SETTINGS: CompressorSettings = {
  threshold: -24,
  ratio: 4,
  attack: 0.003,
  release: 0.25,
  knee: 30,
};

function copyBuffer(source: AudioBuffer): AudioBuffer {
  const context = Tone.getContext().rawContext as AudioContext;
  const copy = context.createBuffer(source.numberOfChannels, source.length, source.sampleRate);
  for (let channel = 0; channel < source.numberOfChannels; channel += 1) {
    copy.copyToChannel(source.getChannelData(channel), channel);
  }
  return copy;
}

async function compressBuffer(
  source: AudioBuffer,
  settings: CompressorSettings,
): Promise<AudioBuffer> {
  const rendered = await Tone.Offline(() => {
    const player = new Tone.Player(source);
    const compressor = new Tone.Compressor(settings);
    player.connect(compressor);
    compressor.toDestination();
    player.start(0);
  }, source.duration, source.numberOfChannels, source.sampleRate);
  const result = rendered.get();
  if (!result) {
    throw new Error('Tone.js did not render the compressed audio');
  }
  return result;
}

export async function applyCompression(
  source: AudioBuffer,
  settings: CompressorSettings = DEFAULT_COMPRESSOR_SETTINGS,
  region?: { start: number; end: number },
): Promise<AudioBuffer> {
  if (
    !Number.isFinite(settings.threshold) ||
    settings.threshold < -100 ||
    settings.threshold > 0 ||
    !Number.isFinite(settings.ratio) ||
    settings.ratio < 1 ||
    settings.ratio > 20 ||
    !Number.isFinite(settings.attack) ||
    settings.attack < 0 ||
    settings.attack > 1 ||
    !Number.isFinite(settings.release) ||
    settings.release < 0 ||
    settings.release > 1 ||
    !Number.isFinite(settings.knee) ||
    settings.knee < 0 ||
    settings.knee > 40
  ) {
    throw new Error('Compressor parameters are outside the supported ranges');
  }

  if (!region) return compressBuffer(source, settings);

  const start = Math.max(0, Math.floor(region.start * source.sampleRate));
  const end = Math.min(source.length, Math.floor(region.end * source.sampleRate));
  if (end <= start) throw new Error('Select a valid audio region to compress');

  const context = Tone.getContext().rawContext as AudioContext;
  const selected = context.createBuffer(source.numberOfChannels, end - start, source.sampleRate);
  for (let channel = 0; channel < source.numberOfChannels; channel += 1) {
    selected.copyToChannel(source.getChannelData(channel).subarray(start, end), channel);
  }
  const compressed = await compressBuffer(selected, settings);
  const output = copyBuffer(source);
  for (let channel = 0; channel < source.numberOfChannels; channel += 1) {
    output.copyToChannel(compressed.getChannelData(channel).subarray(0, end - start), channel, start);
  }
  return output;
}
