import { GoogleGenAI } from "@google/genai";

export function createGemini() {
  const { GEMINI_API_KEY, GEMINI_MODEL } = process.env;
  if (!GEMINI_API_KEY || !GEMINI_MODEL) {
    throw new Error("Isi GEMINI_API_KEY dan GEMINI_MODEL di .env");
  }
  return { ai: new GoogleGenAI({ apiKey: GEMINI_API_KEY }), model: GEMINI_MODEL };
}
