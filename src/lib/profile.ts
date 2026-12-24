import { AccessibilityProfile, DEFAULT_PROFILE } from './types';

const STORAGE_KEY = 'accessifix-profile';
const ONBOARDED_KEY = 'accessifix-onboarded';

export function getProfile(): AccessibilityProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return DEFAULT_PROFILE;
}

export function saveProfile(profile: AccessibilityProfile): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function isOnboarded(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(ONBOARDED_KEY) === 'true';
}

export function setOnboarded(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ONBOARDED_KEY, 'true');
}

export function clearOnboarding(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ONBOARDED_KEY);
}
