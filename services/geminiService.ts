import { GoogleGenAI } from "@google/genai";

declare var process: any;

// Helper to convert file to Base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (!base64String) {
          reject(new Error("Failed to read file"));
          return;
      }
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const processPassportPhoto = async (
  file: File,
  customPrompt: string
): Promise<string> => {
  // Initialize GoogleGenAI with process.env.API_KEY as per coding guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelId = "gemini-2.5-flash-image"; 

  const imagePart = await fileToGenerativePart(file);

  const fullPrompt = `
    You are a professional AI photo editor.
    
    Task: ${customPrompt}

    General Instructions:
    1. Output ONLY the processed image.
    2. Maintain high resolution and quality.
    3. Unless the prompt explicitly says to change it, preserve the person's face identity, hair, and clothing style.
    4. Ensure the output is realistic and professional.
    5. Do not output any text, markdown, or JSON. Just the image bytes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
            imagePart,
            { text: fullPrompt }
        ]
      },
    });

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
        const parts = candidates[0].content.parts;
        for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            }
        }
    }
    
    throw new Error("No image was generated. The model might have returned text instead of an image.");

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to process image with AI. Please try again.");
  }
};