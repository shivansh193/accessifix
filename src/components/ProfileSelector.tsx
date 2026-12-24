'use client';

import { motion } from 'framer-motion';
import { AccessibilityProfile, ColorBlindnessType } from '@/lib/types';

interface Props {
  profile: AccessibilityProfile;
  onChange: (profile: AccessibilityProfile) => void;
}

const NEEDS = [
  {
    key: 'lowVision' as const,
    label: 'Low Vision',
    description: 'Larger text, higher contrast, enhanced visibility',
    icon: '👁️',
  },
  {
    key: 'dyslexia' as const,
    label: 'Dyslexia',
    description: 'Dyslexia-friendly font, increased spacing, reading guides',
    icon: '📖',
  },
  {
    key: 'motorImpairment' as const,
    label: 'Motor Impairment',
    description: 'Larger click targets, keyboard navigation, reduced precision needs',
    icon: '🖐️',
  },
  {
    key: 'cognitiveAccessibility' as const,
    label: 'Cognitive Accessibility',
    description: 'Simplified text, summaries, reduced visual clutter',
    icon: '🧠',
  },
  {
    key: 'screenReader' as const,
    label: 'Screen Reader Optimization',
    description: 'Enhanced semantic structure, ARIA labels, clean reading order',
    icon: '🔊',
  },
];

const COLOR_BLINDNESS_OPTIONS: { value: ColorBlindnessType; label: string; description: string }[] = [
  { value: 'none', label: 'None', description: 'No color vision adjustment' },
  { value: 'protanopia', label: 'Protanopia', description: 'Difficulty with red-green (red-weak)' },
  { value: 'deuteranopia', label: 'Deuteranopia', description: 'Difficulty with red-green (green-weak)' },
  { value: 'tritanopia', label: 'Tritanopia', description: 'Difficulty with blue-yellow' },
];

export default function ProfileSelector({ profile, onChange }: Props) {
  function toggleNeed(key: keyof AccessibilityProfile) {
    if (key === 'colorBlindness') return;
    onChange({ ...profile, [key]: !profile[key] });
  }

  function setColorBlindness(type: ColorBlindnessType) {
    onChange({ ...profile, colorBlindness: type });
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {NEEDS.map((need, i) => {
          const active = profile[need.key] as boolean;
          return (
            <motion.button
              key={need.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => toggleNeed(need.key)}
              className={`
                p-5 rounded-2xl border-2 text-left transition-all
                ${active
                  ? 'border-primary bg-primary/10 shadow-md'
                  : 'border-border bg-surface hover:border-primary/40 hover:bg-surface-hover'
                }
              `}
              role="checkbox"
              aria-checked={active}
              aria-label={need.label}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl" aria-hidden="true">{need.icon}</span>
                <div>
                  <div className="font-semibold text-base">{need.label}</div>
                  <div className="text-sm text-muted mt-1">{need.description}</div>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${active ? 'bg-primary border-primary' : 'border-border'}`}>
                  {active && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-lg">Color Vision</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {COLOR_BLINDNESS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setColorBlindness(opt.value)}
              className={`
                p-4 rounded-xl border-2 text-center transition-all
                ${profile.colorBlindness === opt.value
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-surface hover:border-primary/40'
                }
              `}
              role="radio"
              aria-checked={profile.colorBlindness === opt.value}
            >
              <div className="font-medium text-sm">{opt.label}</div>
              <div className="text-xs text-muted mt-1">{opt.description}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
