
import { WoodSample, Dimension } from './types';

// Raw data: Richness, Gorgeousness, Dynamism, Intensity, Preference
// Based on updated experimental data provided
const RAW_DATA: Record<string, number[][]> = {
  "WOOD-A": [
    [1.2, 1.0, 1.5, 0.8, 1.3],  // 0 deg
    [1.1, 0.9, 1.4, 0.7, 1.2],  // 10 deg
    [1.0, 0.8, 1.3, 0.6, 1.1],  // 20 deg
    [0.9, 0.7, 1.2, 0.5, 1.0],  // 30 deg
    [0.8, 0.6, 1.1, 0.4, 0.9],  // 40 deg
    [0.7, 0.5, 1.0, 0.3, 0.8],  // 50 deg
    [0.6, 0.4, 0.9, 0.2, 0.7],  // 60 deg
    [0.5, 0.3, 0.8, 0.1, 0.6],  // 70 deg
    [0.4, 0.2, 0.7, 0.0, 0.5],  // 80 deg
    [0.3, 0.1, 0.6, -0.1, 0.4], // 90 deg
    [0.2, 0.0, 0.5, -0.2, 0.3], // 100 deg
    [0.1, -0.1, 0.4, -0.3, 0.2], // 110 deg
    [0.0, -0.2, 0.3, -0.4, 0.1], // 120 deg
    [-0.1, -0.3, 0.2, -0.5, 0.0], // 130 deg
    [-0.2, -0.4, 0.1, -0.6, -0.1], // 140 deg
    [-0.3, -0.5, 0.0, -0.7, -0.2], // 150 deg
    [-0.4, -0.6, -0.1, -0.8, -0.3], // 160 deg
    [-0.5, -0.7, -0.2, -0.9, -0.4], // 170 deg
    [-0.6, -0.8, -0.3, -1.0, -0.5]  // 180 deg
  ],
  "WOOD-B": [
    [0.8, 0.6, 1.2, 0.5, 1.0],
    [0.7, 0.5, 1.1, 0.4, 0.9],
    [0.6, 0.4, 1.0, 0.3, 0.8],
    [0.5, 0.3, 0.9, 0.2, 0.7],
    [0.4, 0.2, 0.8, 0.1, 0.6],
    [0.3, 0.1, 0.7, 0.0, 0.5],
    [0.2, 0.0, 0.6, -0.1, 0.4],
    [0.1, -0.1, 0.5, -0.2, 0.3],
    [0.0, -0.2, 0.4, -0.3, 0.2],
    [-0.1, -0.3, 0.3, -0.4, 0.1],
    [-0.2, -0.4, 0.2, -0.5, 0.0],
    [-0.3, -0.5, 0.1, -0.6, -0.1],
    [-0.4, -0.6, 0.0, -0.7, -0.2],
    [-0.5, -0.7, -0.1, -0.8, -0.3],
    [-0.6, -0.8, -0.2, -0.9, -0.4],
    [-0.7, -0.9, -0.3, -1.0, -0.5],
    [-0.8, -1.0, -0.4, -1.1, -0.6],
    [-0.9, -1.1, -0.5, -1.2, -0.7],
    [-1.0, -1.2, -0.5, -1.3, -0.8]
  ],
  "WOOD-C": [
    [1.5, 1.3, 1.8, 1.0, 1.6],
    [1.4, 1.2, 1.7, 0.9, 1.5],
    [1.3, 1.1, 1.6, 0.8, 1.4],
    [1.2, 1.0, 1.5, 0.7, 1.3],
    [1.1, 0.9, 1.4, 0.6, 1.2],
    [1.0, 0.8, 1.3, 0.5, 1.1],
    [0.9, 0.7, 1.2, 0.4, 1.0],
    [0.8, 0.6, 1.1, 0.3, 0.9],
    [0.7, 0.5, 1.0, 0.2, 0.8],
    [0.6, 0.4, 0.9, 0.1, 0.7],
    [0.5, 0.3, 0.8, 0.0, 0.6],
    [0.4, 0.2, 0.7, -0.1, 0.5],
    [0.3, 0.1, 0.6, -0.2, 0.4],
    [0.2, 0.0, 0.5, -0.3, 0.3],
    [0.1, -0.1, 0.4, -0.4, 0.2],
    [0.0, -0.2, 0.3, -0.5, 0.1],
    [-0.1, -0.3, 0.2, -0.6, 0.0],
    [-0.2, -0.4, 0.1, -0.7, -0.1],
    [-0.3, -0.5, 0.0, -0.8, -0.2]
  ],
  "WOOD-D": [
    [0.5, 0.3, 0.8, 0.2, 0.6],
    [0.4, 0.2, 0.7, 0.1, 0.5],
    [0.3, 0.1, 0.6, 0.0, 0.4],
    [0.2, 0.0, 0.5, -0.1, 0.3],
    [0.1, -0.1, 0.4, -0.2, 0.2],
    [0.0, -0.2, 0.3, -0.3, 0.1],
    [-0.1, -0.3, 0.2, -0.4, 0.0],
    [-0.2, -0.4, 0.1, -0.5, -0.1],
    [-0.3, -0.5, 0.0, -0.6, -0.2],
    [-0.4, -0.6, -0.1, -0.7, -0.3],
    [-0.5, -0.7, -0.2, -0.8, -0.4],
    [-0.6, -0.8, -0.3, -0.9, -0.5],
    [-0.7, -0.9, -0.4, -1.0, -0.6],
    [-0.8, -1.0, -0.5, -1.1, -0.7],
    [-0.9, -1.1, -0.6, -1.2, -0.8],
    [-1.0, -1.2, -0.7, -1.3, -0.9],
    [-1.1, -1.3, -0.8, -1.4, -1.0],
    [-1.2, -1.4, -0.9, -1.5, -1.1],
    [-1.3, -1.5, -0.9, -1.6, -1.2]
  ],
  "WOOD-E": [
    [1.0, 0.8, 1.5, 0.6, 1.2],
    [0.9, 0.7, 1.4, 0.5, 1.1],
    [0.8, 0.6, 1.3, 0.4, 1.0],
    [0.7, 0.5, 1.2, 0.3, 0.9],
    [0.6, 0.4, 1.1, 0.2, 0.8],
    [0.5, 0.3, 1.0, 0.1, 0.7],
    [0.0, -0.2, 0.5, -0.4, 0.2],
    [-0.5, -0.7, 0.0, -0.9, -0.3],
    [-2.0, -2.2, -1.5, -2.5, -2.3],
    [-2.0, -2.3, -1.6, -2.6, -2.4],
    [-1.8, -2.0, -1.3, -2.3, -2.1],
    [-1.5, -1.8, -1.0, -2.0, -1.8],
    [-1.0, -1.3, -0.5, -1.5, -1.3],
    [-0.5, -0.8, 0.0, -1.0, -0.8],
    [0.0, -0.3, 0.5, -0.5, -0.3],
    [0.5, 0.2, 1.0, 0.0, 0.2],
    [0.8, 0.5, 1.3, 0.3, 0.5],
    [1.0, 0.8, 1.5, 0.6, 0.8],
    [1.2, 1.0, 1.8, 0.8, 1.0]
  ]
};

const generateAngles = (woodId: string, imageName: string) => {
  return RAW_DATA[woodId].map((scores, idx) => ({
    angle: idx * 10,
    scores: {
      [Dimension.RICHNESS]: scores[0],
      [Dimension.GORGEOUSNESS]: scores[1],
      [Dimension.DYNAMISM]: scores[2],
      [Dimension.INTENSITY]: scores[3],
      [Dimension.PREFERENCE]: scores[4],
    },
    // Points to the public folder. Ensure files are named wood-a.jpg, wood-b.jpg, etc.
    thumbnailUrl: `/${imageName}.jpg` 
  }));
};

export const WOOD_SAMPLES: WoodSample[] = [
  { id: "A", name: "Sample 1 (A)", type: "Golden Silk Nanmu", angles: generateAngles("WOOD-A", "wood-a") },
  { id: "B", name: "Sample 2 (B)", type: "Golden Silk Nanmu", angles: generateAngles("WOOD-B", "wood-b") },
  { id: "C", name: "Sample 3 (C)", type: "Golden Silk Nanmu", angles: generateAngles("WOOD-C", "wood-c") },
  { id: "D", name: "Sample 4 (D)", type: "Golden Silk Nanmu", angles: generateAngles("WOOD-D", "wood-d") },
  { id: "E", name: "Sample 5 (E)", type: "Golden Silk Nanmu", angles: generateAngles("WOOD-E", "wood-e") },
];

export const FURNITURE_STYLES = [
  { 
    name: "Modern New Chinese", 
    description: "Blends traditional Chinese aesthetics with modern minimalism. Emphasizes clean lines, dark woods, and subtle gold accents.",
    image: "/furniture/1.jpg"
  },
  { 
    name: "Minimalist Zen", 
    description: "Focuses on simplicity, natural materials, and creating a calming atmosphere. Uses light woods and neutral tones.",
    image: "/furniture/2.jpg"
  },
  { 
    name: "Classic Luxury", 
    description: "Ornate and detailed, using rich, dark woods like mahogany or rosewood. Features intricate carvings and plush fabrics.",
    image: "/furniture/3.jpg"
  },
  { 
    name: "Scandinavian Simple", 
    description: "Functional and beautiful, prioritizing functionality and light, airy spaces. Uses pale woods like ash and beech.",
    image: "/furniture/4.jpg"
  }
];