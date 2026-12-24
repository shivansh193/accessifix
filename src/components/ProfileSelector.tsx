'use client';

import React from 'react';
import { AccessibilityProfile } from '@/lib/types';

interface Props {
  profile: AccessibilityProfile;
  onChange: (p: AccessibilityProfile) => void;
}

const NEEDS: {
  key: keyof AccessibilityProfile;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'lowVision',
    label: 'Low vision',
    desc: 'Larger text, higher contrast, enhanced visibility',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  },
  {
    key: 'dyslexia',
    label: 'Dyslexia',
    desc: 'OpenDyslexic font, wider letter and word spacing',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>,
  },
  {
    key: 'motorImpairment',
    label: 'Motor',
    desc: 'Larger click targets (48px minimum), reduced precision needed',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 00-2-2 2 2 0 00-2 2"/><path d="M14 10V4a2 2 0 00-2-2 2 2 0 00-2 2v6"/><path d="M10 10.5V6a2 2 0 00-2-2 2 2 0 00-2 2v8"/><path d="M18 8a2 2 0 012 2v7.4a2 2 0 01-.6 1.4L15 23"/><path d="M6 15a2 2 0 01-2-2"/></svg>,
  },
  {
    key: 'cognitiveAccessibility',
    label: 'Cognitive',
    desc: 'Simplified text, page summaries, reduced visual clutter',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a8 8 0 018 8c0 2.5-1.5 5-3 6.5V18a2 2 0 01-2 2h-6a2 2 0 01-2-2v-1.5C5.5 15 4 12.5 4 10a8 8 0 018-8z"/><path d="M10 22h4"/></svg>,
  },
  {
    key: 'screenReader',
    label: 'Screen reader',
    desc: 'Better ARIA labels and semantic document structure',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 010 7.07"/><path d="M19.07 4.93a10 10 0 010 14.14"/></svg>,
  },
];

type CVType = AccessibilityProfile['colorBlindness'];

const COLOR_VISION: { value: CVType; label: string; sub: string }[] = [
  { value: 'none', label: 'Standard', sub: 'No filter' },
  { value: 'protanopia', label: 'Protanopia', sub: 'Red-blind' },
  { value: 'deuteranopia', label: 'Deuteranopia', sub: 'Green-blind' },
  { value: 'tritanopia', label: 'Tritanopia', sub: 'Blue-blind' },
];

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
      className={`
        relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0
        ${on ? 'bg-accent' : 'bg-line-strong'}
      `}
    >
      <span
        className={`
          absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm
          transition-transform duration-200
          ${on ? 'translate-x-5' : 'translate-x-0'}
        `}
      />
    </button>
  );
}

export default function ProfileSelector({ profile, onChange }: Props) {
  function toggleNeed(key: keyof AccessibilityProfile) {
    onChange({ ...profile, [key]: !profile[key] });
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-line overflow-hidden divide-y divide-line">
        {NEEDS.map((need) => {
          const active = !!profile[need.key];
          return (
            <button
              key={need.key}
              onClick={() => toggleNeed(need.key)}
              className={`
                w-full flex items-center gap-4 px-5 py-4 text-left transition-colors
                hover:bg-surface
                ${active ? 'bg-accent-soft' : ''}
              `}
            >
              <span className={`flex-shrink-0 ${active ? 'text-accent' : 'text-faint'} transition-colors`}>
                {need.icon}
              </span>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium block">{need.label}</span>
                <span className="text-xs text-muted block mt-0.5">{need.desc}</span>
              </div>
              <Toggle on={active} onToggle={() => toggleNeed(need.key)} />
            </button>
          );
        })}
      </div>

      <div>
        <label className="text-sm font-medium text-muted block mb-3 px-1">Color vision</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {COLOR_VISION.map((cv) => {
            const active = profile.colorBlindness === cv.value;
            return (
              <button
                key={cv.value}
                onClick={() => onChange({ ...profile, colorBlindness: cv.value })}
                className={`
                  px-4 py-3 rounded-xl text-center transition-all text-sm
                  ${active
                    ? 'bg-accent text-white font-medium'
                    : 'bg-surface border border-line hover:border-line-strong text-fg'
                  }
                `}
              >
                <span className="block font-medium">{cv.label}</span>
                <span className={`block text-xs mt-0.5 ${active ? 'text-white/70' : 'text-muted'}`}>
                  {cv.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
