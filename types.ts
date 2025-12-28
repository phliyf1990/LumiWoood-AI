
export enum Dimension {
  RICHNESS = "丰富_单一",
  GORGEOUSNESS = "华丽_朴素",
  DYNAMISM = "静态_动态",
  INTENSITY = "柔和_强烈",
  PREFERENCE = "喜欢_厌恶"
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