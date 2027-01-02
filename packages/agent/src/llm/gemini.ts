// Pabrik model Gemini Flash menggunakan GEMINI_API_KEY dan GEMINI_MODEL dari environment.
import { createGoogle } from "@ai-sdk/google";

export function createGemini() {
  const { GEMINI_API_KEY, GEMINI_MODEL } = process.env;
  if (!GEMINI_API_KEY || !GEMINI_MODEL) {
    throw new Error("Isi GEMINI_API_KEY dan GEMINI_MODEL di .env");
  }
  return createGoogle({ apiKey: GEMINI_API_KEY })(GEMINI_MODEL);
}
