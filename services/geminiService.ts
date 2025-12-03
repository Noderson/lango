import { GoogleGenAI, Type } from "@google/genai";
import { PronunciationResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getPronunciationTips = async (
  phrase: string,
  targetLang: 'ht' | 'pt'
): Promise<PronunciationResult> => {
  if (!apiKey) {
    return {
      score: 85,
      feedback: "Modo de demonstração (Sem API Key). Sua pronúncia foi boa!",
      phoneticTips: "Tente enfatizar mais as vogais nasais."
    };
  }

  try {
    const prompt = `
      Act as a language tutor. A student is trying to pronounce the phrase "${phrase}" in ${targetLang === 'ht' ? 'Haitian Creole' : 'Portuguese'}.
      Provide a breakdown of how to pronounce it phonetically for a speaker of the opposite language (Portuguese speaker learning Creole or vice versa).
      Provide a specific tip on the hardest sound in this phrase.
      Return the response in JSON format.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "A simulated score from 0 to 100 based on difficulty" },
            feedback: { type: Type.STRING, description: "General feedback or encouragement" },
            phoneticTips: { type: Type.STRING, description: "Specific phonetic instruction" }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as PronunciationResult;
    }
    throw new Error("No response text");

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      score: 0,
      feedback: "Erro ao conectar com o tutor IA.",
      phoneticTips: "Verifique sua conexão."
    };
  }
};