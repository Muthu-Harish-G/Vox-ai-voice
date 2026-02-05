
import { GoogleGenAI, Type } from "@google/genai";
import { SupportedLanguage, DetectionResult, Classification } from "./types";

const SYSTEM_INSTRUCTION = `
You are a senior forensic audio analyst. Your primary goal is to distinguish between human speech and AI-generated (synthetic) speech.

Target Languages: Tamil, English, Hindi, Malayalam, Telugu.

Forensic Markers to Check:
1. Spectral Continuity: AI often lacks natural noise floors or has "perfect" high-frequency cuts.
2. Glottal pulses: Look for organic irregularities in human vocal cord vibrations vs. the mathematical regularity of neural vocoders.
3. Breath/Pause Logic: Human speech contains physiological pauses (breaths, swallows). AI often places pauses at unnatural linguistic intervals.
4. Linguistic Nuance (Local Dialects): Check for natural prosody in South Asian languages. AI models sometimes struggle with the specific tonal inflections of Malayalam or the complex conjunct consonants in Telugu and Tamil.

Output Requirements:
- classification: MUST be either "AI_GENERATED" or "HUMAN".
- confidenceScore: A float between 0.0 and 1.0.
- explanation: A concise, technical reason for the classification.

Respond ONLY in JSON.
`;

export async function detectVoice(
  audioBase64: string,
  language: SupportedLanguage
): Promise<DetectionResult> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/mp3',
              data: audioBase64
            }
          },
          {
            text: `Forensic Task: Analyze this ${language} audio. Determine if it's HUMAN or AI_GENERATED.`
          }
        ]
      }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          classification: {
            type: Type.STRING,
            enum: ['AI_GENERATED', 'HUMAN'],
          },
          confidenceScore: {
            type: Type.NUMBER,
          },
          explanation: {
            type: Type.STRING,
          }
        },
        required: ['classification', 'confidenceScore', 'explanation']
      }
    }
  });

  const resultStr = response.text;
  const parsed = JSON.parse(resultStr);

  return {
    status: 'success',
    language,
    classification: parsed.classification as Classification,
    confidenceScore: parsed.confidenceScore,
    explanation: parsed.explanation
  };
}
