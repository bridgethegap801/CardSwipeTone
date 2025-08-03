// Magnetic stripe encoding utilities

export interface TrackSpecs {
  bitsPerChar: number;
  bitsPerInch: number;
  zeroFreq: number;
  oneFreq: number;
  charSet: string;
}

export const TRACK_SPECS: Record<string, TrackSpecs> = {
  track1: {
    bitsPerChar: 7,
    bitsPerInch: 210,
    zeroFreq: 2034, // Hz for F2F encoding
    oneFreq: 3056, // Hz for F2F encoding
    charSet: " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_",
  },
  track2: {
    bitsPerChar: 5,
    bitsPerInch: 75,
    zeroFreq: 1434,
    oneFreq: 2151,
    charSet: "0123456789:;<=>?",
  },
  track3: {
    bitsPerChar: 5,
    bitsPerInch: 210,
    zeroFreq: 2034,
    oneFreq: 3056,
    charSet: "0123456789:;<=>?",
  },
};

export function validateTrackData(trackName: string, data: string): boolean {
  const specs = TRACK_SPECS[trackName];
  if (!specs) return false;

  // Check if all characters are valid
  for (const char of data) {
    if (!specs.charSet.includes(char)) {
      return false;
    }
  }

  return true;
}

export function encodeTrackData(trackName: string, data: string): number[] {
  const specs = TRACK_SPECS[trackName];
  const bits: number[] = [];

  // Add start sentinel (varies by track)
  if (trackName === 'track1') {
    bits.push(...charToBits('%', specs));
  } else {
    bits.push(...charToBits(';', specs));
  }

  // Encode data
  for (const char of data) {
    bits.push(...charToBits(char, specs));
  }

  // Add end sentinel
  if (trackName === 'track1') {
    bits.push(...charToBits('?', specs));
  } else {
    bits.push(...charToBits('?', specs));
  }

  // Add LRC (Longitudinal Redundancy Check)
  const lrc = calculateLRC(bits, specs.bitsPerChar);
  bits.push(...lrc);

  return bits;
}

function charToBits(char: string, specs: TrackSpecs): number[] {
  const index = specs.charSet.indexOf(char);
  if (index === -1) throw new Error(`Invalid character: ${char}`);

  const bits: number[] = [];
  let value = index;

  // Convert to binary (LSB first for magnetic stripe)
  for (let i = 0; i < specs.bitsPerChar; i++) {
    bits.push(value & 1);
    value >>= 1;
  }

  return bits;
}

function calculateLRC(bits: number[], bitsPerChar: number): number[] {
  const charCount = Math.floor(bits.length / bitsPerChar);
  const lrc: number[] = new Array(bitsPerChar).fill(0);

  for (let char = 0; char < charCount; char++) {
    for (let bit = 0; bit < bitsPerChar; bit++) {
      lrc[bit] ^= bits[char * bitsPerChar + bit];
    }
  }

  return lrc;
}

export function addNoiseToSignal(signal: Float32Array, quality: string): Float32Array {
  const noiseLevel = quality === 'clean' ? 0 : quality === 'realistic' ? 0.02 : 0.05;
  
  if (noiseLevel === 0) return signal;

  const noisySignal = new Float32Array(signal.length);
  for (let i = 0; i < signal.length; i++) {
    const noise = (Math.random() - 0.5) * noiseLevel;
    noisySignal[i] = signal[i] + noise;
  }

  return noisySignal;
}
