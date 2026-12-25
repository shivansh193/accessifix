'use client';

import { AccessibilityProfile } from '@/lib/types';

interface Props {
  profile: AccessibilityProfile;
  onChange: (p: AccessibilityProfile) => void;
}

function NeedIcon({ name, active }: { name: string; active: boolean }) {
  const color = active ? 'var(--accent)' : 'var(--muted)';
  const icons: Record<string, React.ReactNode> = {
    lowVision: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
    dyslexia: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7V4h16v3M9 20h6M12 4v16" />
      </svg>
    ),
    motorImpairment: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 11V6a2 2 0 00-2-2 2 2 0 00-2 2v0M14 10V4a2 2 0 00-2-2 2 2 0 00-2 2v6M10 10.5V6a2 2 0 00-2-2 2 2 0 00-2 2v8" />
        <path d="M18 8a2 2 0 012 2v7.4a2 2 0 01-.6 1.4l-3 2.9a2 2 0 01-1.4.6H9a2 2 0 01-1.5-.7L4 17" />
      </svg>
    ),
    cognitiveAccessibility: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a8 8 0 018 8c0 6-8 12-8 12S4 16 4 10a8 8 0 018-8z" opacity="0" />
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2" />
        <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2" />
      </svg>
    ),
    screenReader: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 010 7.07" />
        <path d="M19.07 4.93a10 10 0 010 14.14" />
      </svg>
    ),
  };
  return <span className="shrink-0 mt-0.5">{icons[name]}</span>;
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
              className="w-full flex items-start gap-4 px-5 py-4 text-left hover:bg-surface transition-colors"
            >
              <NeedIcon name={need.key} active={active} />
              <div className="min-w-0 flex-1 pt-0.5">
                <span className="text-[15px] font-medium block text-fg">{need.label}</span>
                <span className="text-[13px] text-muted block mt-1 leading-relaxed">{need.desc}</span>
              </div>
              <div className="pt-0.5 shrink-0">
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
