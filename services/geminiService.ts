import { GoogleGenAI, Type } from "@google/genai";
import { Dimension, WoodScores } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert URL to base64 for Gemini input
const urlToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data url prefix (e.g. "data:image/jpeg;base64,")
        resolve(base64String.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error converting image to base64:", error);
    return "";
  }
};

export const predictStyleVector = async (description: string): Promise<WoodScores> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following furniture design description and predict its ideal 5-dimensional image vector.
    
    The dimensions are:
    1. ${Dimension.RICHNESS} (Richness vs Simplicity)
    2. ${Dimension.GORGEOUSNESS} (Gorgeousness vs Plainness)
    3. ${Dimension.DYNAMISM} (Static vs Dynamic)
    4. ${Dimension.INTENSITY} (Soft vs Intense)
    5. ${Dimension.PREFERENCE} (Dislike vs Like - predict general aesthetic appeal for this style)

    Each dimension should be a score from -3.0 to +3.0.
    0 is neutral. Positive is the first quality (e.g., Rich), Negative is the second (e.g., Simple).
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
    return JSON.parse(response.text?.trim() || "{}");
  } catch (e) {
    // Fallback vector using new neutral keys (0)
    return {
      [Dimension.RICHNESS]: 0,
      [Dimension.GORGEOUSNESS]: 0,
      [Dimension.DYNAMISM]: 0,
      [Dimension.INTENSITY]: 0,
      [Dimension.PREFERENCE]: 0,
    };
  }
};

export const generateRenderPrompt = async (woodName: string, angle: number, furnitureType: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert 3D rendering and material design prompt engineer.
    
    Inputs:
    - Furniture Type: ${furnitureType}
    - Material Name: ${woodName}
    - Lighting Angle: ${angle} degrees
    
    Task:
    - The user will provide a specific WOOD TEXTURE IMAGE.
    - Write a prompt that instructs the AI to generate a ${furnitureType} and APPLY this wood texture to its surface.
    - Emphasize that the grain pattern, color, and specific defects (knots/waves) from the provided image must be preserved and wrapped around the furniture geometry.
    - Use keywords like: "texture mapping", "material application", "surface projection", "using the provided wood sample".
    - Setting: Minimalist studio lighting that highlights the texture.
    
    Output ONLY the prompt text.`,
  });
  return response.text || `Generate a ${furnitureType} with the provided Golden Silk Nanmu texture mapped onto its surface. High fidelity material rendering, 8k.`;
};

export const generateFinalRender = async (prompt: string, textureUrl: string): Promise<string> => {
  try {
    const base64Texture = await urlToBase64(textureUrl);

    if (!base64Texture) {
      throw new Error("Failed to process wood texture image.");
    }

    // Using 'gemini-2.5-flash-image' (Nano Banana) with multimodal input (Text + Image)
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { 
            text: `${prompt} IMPORTANT: The furniture must be made of the wood shown in the attached image. Apply the texture from the image to the furniture object realistically.` 
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Texture
            }
          }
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
    console.warn("No image data in response");
    return "https://picsum.photos/1200/675"; // Fallback
  } catch (error) {
    console.error("Image generation failed:", error);
    return "https://picsum.photos/1200/675"; // Fallback
  }
};