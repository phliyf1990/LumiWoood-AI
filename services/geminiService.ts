
import { GoogleGenAI, Type } from "@google/genai";
import { Dimension, WoodScores } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const predictStyleVector = async (description: string): Promise<WoodScores> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following furniture design description and predict its ideal 5-dimensional image vector.
    Each dimension should be a score from 1.0 to 10.0.
    Description: "${description}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          [Dimension.RICHNESS]: { type: Type.NUMBER },
          [Dimension.GORGEOUSNESS]: { type: Type.NUMBER },
          [Dimension.DYNAMISM]: { type: Type.NUMBER },
          [Dimension.INTENSITY]: { type: Type.NUMBER },
          [Dimension.PREFERENCE]: { type: Type.NUMBER },
        },
        required: [Dimension.RICHNESS, Dimension.GORGEOUSNESS, Dimension.DYNAMISM, Dimension.INTENSITY, Dimension.PREFERENCE]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (e) {
    // Fallback vector
    return {
      [Dimension.RICHNESS]: 5,
      [Dimension.GORGEOUSNESS]: 5,
      [Dimension.DYNAMISM]: 5,
      [Dimension.INTENSITY]: 5,
      [Dimension.PREFERENCE]: 5,
    };
  }
};

export const generateRenderPrompt = async (woodName: string, angle: number, furnitureType: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Construct a high-quality Stable Diffusion prompt for a furniture render.
    Furniture: ${furnitureType}
    Material: ${woodName} (Golden Silk Nanmu)
    Lighting Angle: ${angle} degrees
    Requirement: Emphasize the unique golden silk chatoyancy of the wood, the texture depth, and realistic shadows.`,
  });
  return response.text || "A masterpiece of Golden Silk Nanmu furniture, high detail, 8k render.";
};

export const generateFinalRender = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: prompt }
      ]
    },
    config: {
        imageConfig: {
            aspectRatio: "16:9"
        }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return "https://picsum.photos/1200/675"; // Fallback
};
