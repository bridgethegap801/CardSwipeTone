import { TrackData, AudioSettings, GeneratedFile } from "@shared/schema";
import { encodeTrackData, TRACK_SPECS, validateTrackData, addNoiseToSignal } from "./magstripe-encoding";

export interface AudioGenerationResult {
  audioBuffer: AudioBuffer;
  files: GeneratedFile[];
}

export async function generateAudio(
  trackData: TrackData,
  audioSettings: AudioSettings
): Promise<AudioGenerationResult> {
  const audioContext = new AudioContext();
  const sampleRate = parseInt(audioSettings.sampleRate);
  const files: GeneratedFile[] = [];

  // Validate all enabled tracks
  const enabledTracks = Object.entries(trackData).filter(([_, track]) => track.enabled);
  
  for (const [trackName, track] of enabledTracks) {
    if (!validateTrackData(trackName, track.data)) {
      throw new Error(`Invalid data for ${trackName}`);
    }
  }

  // Generate audio for each enabled track
  let combinedBuffer: AudioBuffer | null = null;
  const trackBuffers: { [key: string]: AudioBuffer } = {};

  // First pass: generate individual track buffers
  for (const [trackName, track] of enabledTracks) {
    if (!track.data.trim()) continue;

    const directions = audioSettings.direction === 'both' 
      ? ['forward', 'reverse'] 
      : [audioSettings.direction];

    for (const direction of directions) {
      const audioBuffer = await generateTrackAudio(
        trackName,
        track.data,
        direction,
        sampleRate,
        audioSettings.quality
      );

      const bufferKey = `${trackName}_${direction}`;
      trackBuffers[bufferKey] = audioBuffer;

      // Use first buffer for preview duration reference
      if (!combinedBuffer) {
        combinedBuffer = audioBuffer;
      }

      // Create individual track files
      const blob = await audioBufferToBlob(audioBuffer, audioSettings.format);
      const url = URL.createObjectURL(blob);
      const fileName = `magstripe_${trackName}_${direction}.${audioSettings.format}`;

      files.push({
        name: fileName,
        size: blob.size,
        duration: audioBuffer.duration,
        blob,
        url,
        track: trackName,
        direction,
      });
    }
  }

  // Second pass: create combined audio files
  if (Object.keys(trackBuffers).length > 1) {
    const directions = audioSettings.direction === 'both' 
      ? ['forward', 'reverse'] 
      : [audioSettings.direction];

    for (const direction of directions) {
      const directionBuffers = Object.entries(trackBuffers)
        .filter(([key]) => key.endsWith(`_${direction}`))
        .map(([_, buffer]) => buffer);

      if (directionBuffers.length > 1) {
        const combinedAudioBuffer = await combineAudioBuffers(directionBuffers, sampleRate);
        const blob = await audioBufferToBlob(combinedAudioBuffer, audioSettings.format);
        const url = URL.createObjectURL(blob);
        const fileName = `magstripe_combined_${direction}.${audioSettings.format}`;

        files.push({
          name: fileName,
          size: blob.size,
          duration: combinedAudioBuffer.duration,
          blob,
          url,
          track: 'combined',
          direction,
        });

        // Use combined buffer for preview
        combinedBuffer = combinedAudioBuffer;
      }
    }
  }

  if (!combinedBuffer) {
    throw new Error("No audio generated");
  }

  return {
    audioBuffer: combinedBuffer,
    files,
  };
}

async function generateTrackAudio(
  trackName: string,
  data: string,
  direction: string,
  sampleRate: number,
  quality: string
): Promise<AudioBuffer> {
  const specs = TRACK_SPECS[trackName];
  const bits = encodeTrackData(trackName, data);
  
  // Calculate timing
  const bitsPerSecond = specs.bitsPerInch * 4; // Assume 4 inches per second swipe speed
  const bitDuration = 1 / bitsPerSecond;
  const totalDuration = bits.length * bitDuration + 0.5; // Add 0.5s padding
  
  const audioContext = new AudioContext({ sampleRate });
  const buffer = audioContext.createBuffer(1, totalDuration * sampleRate, sampleRate);
  const channelData = buffer.getChannelData(0);

  // Generate F2F (Frequency/Frequency) encoded signal
  let sampleIndex = 0;
  const paddingSamples = Math.floor(0.25 * sampleRate); // 0.25s padding at start

  sampleIndex += paddingSamples; // Skip padding at start

  for (let bitIndex = 0; bitIndex < bits.length; bitIndex++) {
    const actualBitIndex = direction === 'reverse' ? bits.length - 1 - bitIndex : bitIndex;
    const bit = bits[actualBitIndex];
    const frequency = bit ? specs.oneFreq : specs.zeroFreq;
    const samplesPerBit = Math.floor(bitDuration * sampleRate);

    for (let i = 0; i < samplesPerBit && sampleIndex < channelData.length; i++) {
      const time = i / sampleRate;
      const phase = 2 * Math.PI * frequency * time;
      channelData[sampleIndex] = Math.sin(phase) * 0.8; // 80% amplitude
      sampleIndex++;
    }
  }

  // Apply noise based on quality setting
  const noisyData = addNoiseToSignal(channelData, quality);
  buffer.copyToChannel(noisyData, 0);

  return buffer;
}

async function combineAudioBuffers(buffers: AudioBuffer[], sampleRate: number): Promise<AudioBuffer> {
  if (buffers.length === 0) {
    throw new Error("No buffers to combine");
  }
  
  if (buffers.length === 1) {
    return buffers[0];
  }

  // Find the maximum duration and length
  const maxDuration = Math.max(...buffers.map(b => b.duration));
  const maxLength = Math.max(...buffers.map(b => b.length));
  
  const audioContext = new AudioContext({ sampleRate });
  const combinedBuffer = audioContext.createBuffer(1, maxLength, sampleRate);
  const combinedData = combinedBuffer.getChannelData(0);

  // Mix all buffers together
  for (const buffer of buffers) {
    const bufferData = buffer.getChannelData(0);
    for (let i = 0; i < bufferData.length && i < combinedData.length; i++) {
      // Add signals together with reduced amplitude to prevent clipping
      combinedData[i] += bufferData[i] / buffers.length;
    }
  }

  return combinedBuffer;
}

async function audioBufferToBlob(buffer: AudioBuffer, format: string): Promise<Blob> {
  if (format === 'wav') {
    return audioBufferToWav(buffer);
  } else {
    // For MP3, we'll fall back to WAV since browser-based MP3 encoding is complex
    return audioBufferToWav(buffer);
  }
}

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const length = buffer.length;
  const numberOfChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const arrayBuffer = new ArrayBuffer(44 + length * 2);
  const view = new DataView(arrayBuffer);

  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  let offset = 0;
  writeString(offset, 'RIFF'); offset += 4;
  view.setUint32(offset, 36 + length * 2, true); offset += 4;
  writeString(offset, 'WAVE'); offset += 4;
  writeString(offset, 'fmt '); offset += 4;
  view.setUint32(offset, 16, true); offset += 4;
  view.setUint16(offset, 1, true); offset += 2;
  view.setUint16(offset, numberOfChannels, true); offset += 2;
  view.setUint32(offset, sampleRate, true); offset += 4;
  view.setUint32(offset, sampleRate * 2, true); offset += 4;
  view.setUint16(offset, numberOfChannels * 2, true); offset += 2;
  view.setUint16(offset, 16, true); offset += 2;
  writeString(offset, 'data'); offset += 4;
  view.setUint32(offset, length * 2, true); offset += 4;

  // Convert float samples to 16-bit PCM
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const sample = Math.max(-1, Math.min(1, channelData[i]));
    view.setInt16(offset, sample * 0x7FFF, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}
