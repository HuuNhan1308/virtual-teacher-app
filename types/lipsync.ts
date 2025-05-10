export type MouthCueValue = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';

export interface MouthCue {
  start: number;
  end: number;
  value: MouthCueValue;
}

export interface LipsyncMetadata {
  soundFile: string;
  duration: number;
}

export interface LipsyncData {
  metadata: LipsyncMetadata;
  mouthCues: MouthCue[];
}

// Mapping from mouth cue values to viseme names
export const VISEME_MAPPING = {
  A: "viseme_PP",
  B: "viseme_kk",
  C: "viseme_I",
  D: "viseme_AA",
  E: "viseme_O",
  F: "viseme_U",
  G: "viseme_FF",
  H: "viseme_TH",
  X: "viseme_PP",
} as const;

export type VisemeType = typeof VISEME_MAPPING[MouthCueValue]; 