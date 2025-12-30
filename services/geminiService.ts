import { GoogleGenAI, Type } from "@google/genai";
import { Dimension, WoodScores } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert URL to base64 for Gemini input
// Refactored to handle data URIs as well
const getBase64 = async (input: string): Promise<string> => {
  if (input.startsWith('data:')) {
    // Already a data URI, extract base64
    return input.split(',')[1];
  }
  
  // It's a URL, fetch it
  try {
    const response = await fetch(input);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data url prefix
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

export const predictStyleVector = async (description: string, imageBase64?: string): Promise<WoodScores> => {
  const parts: any[] = [
    { text: `Analyze the following furniture design description${imageBase64 ? " and the attached reference image" : ""} and predict its ideal 5-dimensional image vector.
    
    The dimensions are:
    1. ${Dimension.RICHNESS} (Richness vs Simplicity)
    2. ${Dimension.GORGEOUSNESS} (Gorgeousness vs Plainness)
    3. ${Dimension.DYNAMISM} (Static vs Dynamic)
    4. ${Dimension.INTENSITY} (Soft vs Intense)
    5. ${Dimension.PREFERENCE} (Dislike vs Like - predict general aesthetic appeal for this style)

    Each dimension should be a score from -3.0 to +3.0.
    0 is neutral. Positive is the first quality (e.g., Rich), Negative is the second (e.g., Simple).
    Description: "${description}"
    ${imageBase64 ? "NOTE: Also heavily weigh the visual style, form, and aesthetics of the attached reference image in your 5-dimensional assessment." : ""}` }
  ];

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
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

export const generateRenderPrompt = async (woodName: string, angle: number, userInput: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert 3D rendering and material design prompt engineer.
    
    Inputs:
    - User Request: ${userInput}
    - Material Name: ${woodName}
    - Lighting Angle: ${angle} degrees
    
    Task:
    - Write a highly detailed image generation prompt.
    - Core Subject: The furniture described in 'User Request'.
    - Material Application: Instruct to apply the ${woodName} texture (from the provided image) to the furniture surface. Emphasize preserving the grain pattern and specific defects (knots/waves).
    - Environment/Scene: CAREFULLY EXTRACT the background scene from the 'User Request' (e.g., 'in a dark room', 'sunlit garden', 'modern office'). If the user provided a scene description, describe it vividly in the prompt. If NO scene is described, default to "Minimalist high-end studio lighting with a neutral background".
    - Style: Photorealistic, 8k, Unreal Engine 5 render, Cinematic lighting.
    
    Output ONLY the prompt text.`,
  });
  return response.text || `Generate a high-quality render of the furniture with ${woodName} texture.`;
};

export const generateFinalRender = async (prompt: string, textureInput: string, furnitureInput?: string | null): Promise<string> => {
  try {
    const textureBase64 = await getBase64(textureInput);
    if (!textureBase64) throw new Error("Failed to process wood texture image.");
    
    const parts: any[] = [];
    
    // 1. Add Texture Image
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: textureBase64
      }
    });

    // 2. Add Furniture Image if available
    let furnitureBase64 = "";
    if (furnitureInput) {
      furnitureBase64 = await getBase64(furnitureInput);
      if (furnitureBase64) {
        parts.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: furnitureBase64
          }
        });
      }
    }

    // 3. Construct Prompt
    let finalPrompt = "";
    if (furnitureBase64) {
      // Prompt optimized for Nano Banana (gemini-2.5-flash-image) synthesis with background control
      finalPrompt = `${prompt}
      
      STRICT IMAGE SYNTHESIS INSTRUCTIONS:
      1. IMAGE 1 (Provided): MATERIAL REFERENCE (Wood Texture).
      2. IMAGE 2 (Provided): GEOMETRY REFERENCE (Furniture Shape).
      
      TASK:
      - GEOMETRY: Retain the EXACT 3D shape, perspective, and form of the furniture in IMAGE 2.
      - MATERIAL: Replace the original material of the furniture in IMAGE 2 with the Wood Texture from IMAGE 1. Wrap the texture realistically.
      - BACKGROUND/SCENE: IGNORE the background in IMAGE 2. GENERATE a new background environment based on the text prompt description above. If the text describes a specific scene (e.g., tearoom, garden, office), you MUST render that background.
      - LIGHTING: Integrate the furniture naturally into the new background scene.`;
    } else {
      finalPrompt = `${prompt}
      
      INSTRUCTIONS:
      1. The image provided is the WOOD TEXTURE material.
      2. Apply this exact wood texture to the furniture described in the text prompt.
      3. Render the background environment exactly as described in the text prompt.
      4. Ensure high fidelity material rendering.`;
    }
    
    // Prepend prompt to parts
    parts.unshift({ text: finalPrompt });

    // Using 'gemini-2.5-flash-image' (Nano Banana) with multimodal input
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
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