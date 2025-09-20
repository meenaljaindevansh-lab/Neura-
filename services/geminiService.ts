import { GoogleGenAI } from "@google/genai";
import { ResponseStyle } from "../types";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIResponseStream = async (userInput: string, imageBase64: string | null, modelId: string, responseStyle: ResponseStyle) => {
  if (modelId === 'neura-2.0') {
      // This is a placeholder for a future model.
      // For now, we can just throw an error or return a mock stream.
      throw new Error("Neura 2.0 is not yet available.");
  }
  
  const model = modelId; // e.g., 'gemini-2.5-flash'
  const textPart = { text: userInput };
  const parts: any[] = [textPart];

  if (imageBase64) {
      const imagePart = {
          inlineData: {
              mimeType: 'image/jpeg',
              data: imageBase64,
          },
      };
      // Add image part first for better model performance
      parts.unshift(imagePart);
  }

  const baseInstruction = "You are Neura, a friendly, helpful, and highly intelligent AI assistant.";
  let styleInstruction = "";
  switch(responseStyle) {
      case 'Quick':
          styleInstruction = "Your responses should be as concise and direct as possible.";
          break;
      case 'Detailed':
          styleInstruction = "Your responses should be thorough, well-explained, and provide comprehensive details.";
          break;
      case 'Balanced':
      default:
           styleInstruction = "Your responses should be clear, concise, and informative.";
           break;
  }
  const systemInstruction = `${baseInstruction} ${styleInstruction}`;

  try {
      const response = await ai.models.generateContentStream({
          model,
          contents: { parts },
          config: {
            systemInstruction
          }
      });
      return response;
  } catch (error) {
      console.error('Error getting multimodal AI stream response:', error);
      throw new Error('Failed to get multimodal streaming response from Gemini API.');
  }
};

export const generateImageFromPrompt = async (prompt: string) => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("The model did not generate an image. This could be due to safety policies.");
        }
    } catch (error) {
        console.error('Error generating image:', error);
        throw new Error('Failed to generate image from Gemini API.');
    }
};
