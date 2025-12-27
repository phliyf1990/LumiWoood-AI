
import { WoodSample, Dimension } from './types';

const generateMockScores = (angle: number, baseScores: any) => {
  // Simulate light intensity variations based on angle (sin/cos curves)
  const factor = Math.sin((angle * Math.PI) / 180);
  return {
    [Dimension.RICHNESS]: Math.min(10, Math.max(1, baseScores.richness + factor * 2 + Math.random())),
    [Dimension.GORGEOUSNESS]: Math.min(10, Math.max(1, baseScores.gorgeousness + factor * 3 + Math.random())),
    [Dimension.DYNAMISM]: Math.min(10, Math.max(1, baseScores.dynamism + (1-factor) * 4 + Math.random())),
    [Dimension.INTENSITY]: Math.min(10, Math.max(1, baseScores.intensity + factor * 5 + Math.random())),
    [Dimension.PREFERENCE]: Math.min(10, Math.max(1, baseScores.preference + Math.random())),
  };
};

export const WOOD_SAMPLES: WoodSample[] = [
  {
    id: "WOOD-001",
    name: "Imperial Golden Silk",
    type: "Golden Silk Nanmu",
    angles: Array.from({ length: 19 }, (_, i) => ({
      angle: i * 10,
      scores: generateMockScores(i * 10, { richness: 7, gorgeousness: 8, dynamism: 4, intensity: 3, preference: 9 }),
      thumbnailUrl: `https://picsum.photos/seed/wood1_${i}/400/400`
    }))
  },
  {
    id: "WOOD-002",
    name: "Swirly Grain Premium",
    type: "Golden Silk Nanmu",
    angles: Array.from({ length: 19 }, (_, i) => ({
      angle: i * 10,
      scores: generateMockScores(i * 10, { richness: 6, gorgeousness: 5, dynamism: 8, intensity: 6, preference: 7 }),
      thumbnailUrl: `https://picsum.photos/seed/wood2_${i}/400/400`
    }))
  },
  {
    id: "WOOD-003",
    name: "Classic Shadow Phoebe",
    type: "Golden Silk Nanmu",
    angles: Array.from({ length: 19 }, (_, i) => ({
      angle: i * 10,
      scores: generateMockScores(i * 10, { richness: 5, gorgeousness: 4, dynamism: 3, intensity: 2, preference: 8 }),
      thumbnailUrl: `https://picsum.photos/seed/wood3_${i}/400/400`
    }))
  }
];

export const FURNITURE_STYLES = [
  { name: "New Chinese Style (新中式)", description: "Elegant, minimalist, balance of dark woods and light fabrics." },
  { name: "Imperial Palace (宫廷风)", description: "Grand, ornate, heavy carvings, highly reflective surfaces." },
  { name: "Zen Minimalist (禅意)", description: "Soft lighting, natural textures, low intensity shadows." },
  { name: "Modern Fusion", description: "Sleek lines, high contrast, dramatic accent lighting." }
];
