export type ColorBlindnessType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'none';

export interface AccessibilityProfile {
  lowVision: boolean;
  colorBlindness: ColorBlindnessType;
  dyslexia: boolean;
  motorImpairment: boolean;
  cognitiveAccessibility: boolean;
  screenReader: boolean;
}

export const DEFAULT_PROFILE: AccessibilityProfile = {
  lowVision: false,
  colorBlindness: 'none',
  dyslexia: false,
  motorImpairment: false,
  cognitiveAccessibility: false,
  screenReader: false,
};

export interface TransformResult {
  originalHtml: string;
  transformedHtml: string;
  url: string;
  pageTitle: string;
  summary?: string;
  transformsApplied: string[];
}
