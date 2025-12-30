
import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const editImage = async (
  base64Image: string,
  prompt: string,
  mimeType: string = 'image/png'
): Promise<string> => {
  const ai = getAIClient();
  
  // Strip the prefix from base64 if present
  const base64Data = base64Image.split(',')[1] || base64Image;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Edit this image based on the following instruction: ${prompt}. Maintain high visual quality, photorealistic textures, and cinematic lighting. Output only the edited image.`,
          },
        ],
      },
      config: {
        // Higher quality generation
        temperature: 0.9,
      }
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No response generated from the model.");
    }

    let editedImageUrl = "";
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        editedImageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!editedImageUrl) {
      // Sometimes it might return text if it failed to process the image correctly
      const textResponse = response.text;
      if (textResponse) {
        throw new Error(`AI Response: ${textResponse}`);
      }
      throw new Error("Could not find image data in the response.");
    }

    return editedImageUrl;
  } catch (error) {
    console.error("Gemini Edit Error:", error);
    throw error;
  }
};
