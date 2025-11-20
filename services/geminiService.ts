import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateWallpapers = async (
  prompt: string,
  aspectRatio: AspectRatio
): Promise<string[]> => {
  try {
    console.log(`Generating images with prompt: "${prompt}" and aspect ratio: ${aspectRatio}`);
    
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 4,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio,
        // We do not set thinking/safety settings here to keep it simple, 
        // but they could be added if needed.
      },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error("No images were generated.");
    }

    // Convert the raw bytes to data URLs
    const imageUrls = response.generatedImages.map((img) => {
      if (!img.image || !img.image.imageBytes) {
         return null;
      }
      return `data:image/jpeg;base64,${img.image.imageBytes}`;
    }).filter((url): url is string => url !== null);

    return imageUrls;

  } catch (error) {
    console.error("Error generating wallpapers:", error);
    throw error;
  }
};