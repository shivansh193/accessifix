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
    label: 'Low vision',
    description: 'Larger text, higher contrast, enhanced visibility',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    ),
    color: '#6366f1',
  },
  {
    key: 'dyslexia' as const,
    label: 'Dyslexia',
    description: 'OpenDyslexic font, wider spacing between letters and words',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>
      </svg>
    ),
    color: '#8b5cf6',
  },
  {
    key: 'motorImpairment' as const,
    label: 'Motor',
    description: 'Larger click targets (48px minimum), reduced precision needed',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/>
        <path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 0 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>
      </svg>
    ),
    color: '#ec4899',
  },
  {
    key: 'cognitiveAccessibility' as const,
    label: 'Cognitive',
    description: 'Simplified text, page summaries, reduced visual clutter',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a8 8 0 0 0-8 8c0 3.4 2.1 6.3 5 7.5V20a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2.5c2.9-1.2 5-4.1 5-7.5a8 8 0 0 0-8-8z"/>
        <path d="M10 22h4"/><path d="M9 17h6"/>
      </svg>
    ),
    color: '#f59e0b',
  },
  {
    key: 'screenReader' as const,
    label: 'Screen reader',
    description: 'Better ARIA labels and semantic document structure',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      </svg>
    ),
    color: '#10b981',
  },
];

const CB_OPTIONS: { value: ColorBlindnessType; label: string; desc: string }[] = [
  { value: 'none', label: 'Standard', desc: 'No filter' },
  { value: 'protanopia', label: 'Protanopia', desc: 'Red-blind' },
  { value: 'deuteranopia', label: 'Deuteranopia', desc: 'Green-blind' },
  { value: 'tritanopia', label: 'Tritanopia', desc: 'Blue-blind' },
];

export default function ProfileSelector({ profile, onChange }: Props) {
  function toggleNeed(key: keyof AccessibilityProfile) {
    if (key === 'colorBlindness') return;
    onChange({ ...profile, [key]: !profile[key] });
  }

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {NEEDS.map((need, i) => {
          const active = profile[need.key] as boolean;
          return (
            <motion.button
              key={need.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => toggleNeed(need.key)}
              className={`
                relative flex flex-col p-5 rounded-xl text-left transition-all overflow-hidden group
                ${active
                  ? 'bg-surface border-2 border-primary shadow-[0_0_24px_rgba(99,102,241,0.12)]'
                  : 'bg-surface border-2 border-transparent hover:border-border-strong'
                }
              `}
              style={{
                boxShadow: active ? `0 0 24px ${need.color}18` : undefined,
              }}
              role="checkbox"
              aria-checked={active}
              aria-label={need.label}
            >
              {/* Accent bar */}
              <div
                className={`absolute top-0 left-0 w-full h-0.5 transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}
                style={{ background: `linear-gradient(90deg, ${need.color}, transparent)` }}
              />

              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                    active ? 'text-white' : 'text-fg-tertiary bg-surface-raised'
                  }`}
                  style={active ? { background: need.color } : undefined}
                >
                  {need.icon}
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  active ? 'border-primary bg-primary' : 'border-border-strong'
                }`}>
                  {active && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <div className="font-display font-semibold text-sm">{need.label}</div>
                <div className="text-xs text-fg-secondary mt-1 leading-relaxed">{need.description}</div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <div>
        <label className="block font-display text-sm font-semibold mb-3">Color vision</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CB_OPTIONS.map((opt) => {
            const active = profile.colorBlindness === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onChange({ ...profile, colorBlindness: opt.value })}
                className={`
                  flex flex-col items-center py-3 px-2 rounded-xl text-center transition-all
                  ${active
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-surface border border-border text-fg-secondary hover:border-border-strong hover:text-fg'
                  }
                `}
                role="radio"
                aria-checked={active}
              >
                <span className="text-sm font-medium">{opt.label}</span>
                <span className={`text-[11px] mt-0.5 ${active ? 'text-white/70' : 'text-fg-tertiary'}`}>{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
