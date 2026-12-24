'use client';

import { motion } from 'framer-motion';
import { AccessibilityProfile, ColorBlindnessType } from '@/lib/types';

interface Props {
  profile: AccessibilityProfile;
  onChange: (profile: AccessibilityProfile) => void;
}

function IconEye() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
}
function IconBook() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
}
function IconHand() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 0 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>;
}
function IconBrain() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A6.5 6.5 0 0 0 3 8.5c0 2.1 1 4 2.6 5.2V22h5.9V13.7c1.5-1.2 2.6-3.1 2.6-5.2A6.5 6.5 0 0 0 9.5 2z"/><path d="M14.5 2A6.5 6.5 0 0 1 21 8.5c0 2.1-1 4-2.6 5.2V22h-5.9"/></svg>;
}
function IconSpeaker() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>;
}

const NEEDS = [
  {
    key: 'lowVision' as const,
    label: 'Low vision',
    description: 'Larger text, higher contrast, enhanced visibility',
    Icon: IconEye,
  },
  {
    key: 'dyslexia' as const,
    label: 'Dyslexia',
    description: 'OpenDyslexic font, wider letter and word spacing',
    Icon: IconBook,
  },
  {
    key: 'motorImpairment' as const,
    label: 'Motor impairment',
    description: 'Larger click targets, reduced need for precision',
    Icon: IconHand,
  },
  {
    key: 'cognitiveAccessibility' as const,
    label: 'Cognitive',
    description: 'Simplified text, page summaries, less visual clutter',
    Icon: IconBrain,
  },
  {
    key: 'screenReader' as const,
    label: 'Screen reader',
    description: 'Better semantic structure and ARIA labels',
    Icon: IconSpeaker,
  },
];

const CB_OPTIONS: { value: ColorBlindnessType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'protanopia', label: 'Protanopia' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'tritanopia', label: 'Tritanopia' },
];

export default function ProfileSelector({ profile, onChange }: Props) {
  function toggleNeed(key: keyof AccessibilityProfile) {
    if (key === 'colorBlindness') return;
    onChange({ ...profile, [key]: !profile[key] });
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        {NEEDS.map((need, i) => {
          const active = profile[need.key] as boolean;
          return (
            <motion.button
              key={need.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              onClick={() => toggleNeed(need.key)}
              className={`
                w-full flex items-center gap-4 p-4 rounded-lg text-left transition-all
                ${active
                  ? 'bg-primary-subtle border border-primary/20'
                  : 'bg-surface border border-border hover:border-border-strong'
                }
              `}
              role="checkbox"
              aria-checked={active}
              aria-label={need.label}
            >
              <div className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${active ? 'bg-primary text-white' : 'bg-surface-raised text-fg-tertiary'}`}>
                <need.Icon />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{need.label}</div>
                <div className="text-xs text-fg-secondary mt-0.5">{need.description}</div>
              </div>
              <div className={`shrink-0 w-10 h-6 rounded-full p-0.5 transition-colors ${active ? 'bg-primary' : 'bg-border-strong'}`}>
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </motion.button>
          );
        })}
      </div>

      <div>
        <label className="block text-sm font-semibold mb-3">Color vision</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CB_OPTIONS.map((opt) => {
            const active = profile.colorBlindness === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onChange({ ...profile, colorBlindness: opt.value })}
                className={`
                  py-2.5 px-3 rounded-lg text-sm font-medium text-center transition-all
                  ${active
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border text-fg-secondary hover:border-border-strong hover:text-fg'
                  }
                `}
                role="radio"
                aria-checked={active}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
