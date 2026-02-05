
export type SupportedLanguage = 'Tamil' | 'English' | 'Hindi' | 'Malayalam' | 'Telugu';

export enum Classification {
  AI_GENERATED = 'AI_GENERATED',
  HUMAN = 'HUMAN'
}

export interface DetectionResult {
  status: 'success' | 'error';
  language: SupportedLanguage;
  classification: Classification;
  confidenceScore: number;
  explanation: string;
}

export interface ApiError {
  status: 'error';
  message: string;
}

export interface DetectionRequest {
  language: SupportedLanguage;
  audioFormat: 'mp3';
  audioBase64: string;
}
