'use client';

import { AccessibilityProfile } from '@/lib/types';

interface Props {
  profile: AccessibilityProfile;
  onChange: (p: AccessibilityProfile) => void;
}

const NEEDS: {
  key: keyof AccessibilityProfile;
  label: string;
  desc: string;
}[] = [
  { key: 'lowVision', label: 'Low vision', desc: 'Larger text, higher contrast, enhanced visibility' },
  { key: 'dyslexia', label: 'Dyslexia', desc: 'OpenDyslexic font, wider letter and word spacing' },
  { key: 'motorImpairment', label: 'Motor impairment', desc: 'Larger click targets (48px minimum), reduced precision needed' },
  { key: 'cognitiveAccessibility', label: 'Cognitive', desc: 'Simplified text, page summaries, reduced visual clutter' },
  { key: 'screenReader', label: 'Screen reader', desc: 'Better ARIA labels and semantic document structure' },
];

type CVType = AccessibilityProfile['colorBlindness'];
const COLOR_VISION: { value: CVType; label: string }[] = [
  { value: 'none', label: 'Standard' },
  { value: 'protanopia', label: 'Protanopia' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'tritanopia', label: 'Tritanopia' },
];

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
      className="relative flex-shrink-0 transition-colors duration-200"
      style={{
        width: '44px',
        height: '24px',
        borderRadius: '12px',
        backgroundColor: on ? 'var(--accent)' : '#D4D4D4',
      }}
    >
      <span
        className="absolute top-0.5 left-0.5 bg-white rounded-full shadow-sm transition-transform duration-200"
        style={{
          width: '20px',
          height: '20px',
          transform: on ? 'translateX(20px)' : 'translateX(0)',
        }}
      />
    </button>
  );
}

export default function ProfileSelector({ profile, onChange }: Props) {
  function toggleNeed(key: keyof AccessibilityProfile) {
    onChange({ ...profile, [key]: !profile[key] });
  }

  return (
    <div>
      <div className="border border-line rounded-lg overflow-hidden divide-y divide-line">
        {NEEDS.map((need) => {
          const active = !!profile[need.key];
          return (
            <button
              key={need.key}
              onClick={() => toggleNeed(need.key)}
              className="w-full flex items-start justify-between gap-4 px-5 py-4 text-left hover:bg-surface transition-colors"
            >
              <div className="min-w-0 pt-0.5">
                <span className="text-[15px] font-medium block text-fg">{need.label}</span>
                <span className="text-[13px] text-muted block mt-1 leading-relaxed">{need.desc}</span>
              </div>
              <div className="pt-0.5">
                <Toggle on={active} onToggle={() => toggleNeed(need.key)} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <span className="text-[13px] font-medium text-muted block mb-3">Color vision</span>
        <div className="flex flex-wrap gap-2">
          {COLOR_VISION.map((cv) => {
            const active = profile.colorBlindness === cv.value;
            return (
              <button
                key={cv.value}
                onClick={() => onChange({ ...profile, colorBlindness: cv.value })}
                className="px-4 py-2 rounded-lg text-[13px] font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--surface)',
                  color: active ? '#FFFFFF' : 'var(--fg)',
                  border: active ? 'none' : '1px solid var(--line)',
                  minHeight: '40px',
                }}
              >
                {cv.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
