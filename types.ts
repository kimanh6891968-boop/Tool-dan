export interface ControlSettings {
  prompt: string;
  consentGiven: boolean;
  numberOfImages: number;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  seed: number; // Seed might not be provided by the edit API, can be a placeholder
}
