
export enum Dimension {
  RICHNESS = "Richness",
  GORGEOUSNESS = "Gorgeousness",
  DYNAMISM = "Dynamism",
  INTENSITY = "Intensity",
  PREFERENCE = "Preference"
}

export interface WoodScores {
  [Dimension.RICHNESS]: number;
  [Dimension.GORGEOUSNESS]: number;
  [Dimension.DYNAMISM]: number;
  [Dimension.INTENSITY]: number;
  [Dimension.PREFERENCE]: number;
}

export interface AngleData {
  angle: number; // 0, 10, 20...180
  scores: WoodScores;
  thumbnailUrl: string;
}

export interface WoodSample {
  id: string;
  name: string;
  type: "Golden Silk Nanmu" | "Redwood" | "Rosewood";
  angles: AngleData[];
}

export interface MatchingResult {
  wood: WoodSample;
  bestAngle: number;
  distance: number;
  targetVector: WoodScores;
}

export type AppStage = "PIPELINE" | "MATCHING" | "RENDERING";
