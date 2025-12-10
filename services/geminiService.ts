import { GoogleGenAI, Type } from "@google/genai";
import { TreeTheme } from "../types";

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTheme = async (mood: string): Promise<TreeTheme> => {
  const model = "gemini-2.5-flash";

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: `Generate a Christmas tree color palette based on the mood or theme: "${mood}". 
      Return a JSON object with a descriptive name, an array of 5 hex color codes that fit the theme (ensure they are bright/visible on black background), and a very short, warm festive greeting in Ukrainian.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "A creative name for the theme" },
            colors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of 5 hex color strings",
            },
            message: { type: Type.STRING, description: "A short festive greeting in Ukrainian" }
          },
          required: ["name", "colors", "message"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as TreeTheme;
    }
    
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback theme if API fails
    return {
      name: "Fallback Festive",
      colors: ["#FF0000", "#FFD700", "#00FF00", "#00FFFF", "#FF00FF"],
      message: "Зі святом! (Offline mode)",
    };
  }
};
