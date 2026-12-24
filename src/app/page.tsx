'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileSelector from '@/components/ProfileSelector';
import ThemeToggle from '@/components/ThemeToggle';
import { AccessibilityProfile, DEFAULT_PROFILE } from '@/lib/types';
import { getProfile, saveProfile, isOnboarded, setOnboarded } from '@/lib/profile';

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState<'hero' | 'profile'>('hero');
  const [profile, setProfile] = useState<AccessibilityProfile>(DEFAULT_PROFILE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (isOnboarded()) {
      setProfile(getProfile());
      router.push('/transform');
      return;
    }
    setLoaded(true);
  }, [router]);

  function handleContinue() {
    saveProfile(profile);
    setOnboarded();
    router.push('/transform');
  }

  const hasAnySelection =
    profile.lowVision ||
    profile.colorBlindness !== 'none' ||
    profile.dyslexia ||
    profile.motorImpairment ||
    profile.cognitiveAccessibility ||
    profile.screenReader;

  if (!loaded) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="h-full overflow-y-auto">
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>

      <AnimatePresence mode="wait">
        {step === 'hero' ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-full flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-16"
          >
            <div className="max-w-5xl w-full">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <p className="text-sm font-medium tracking-widest uppercase text-primary mb-6">
                  Personal accessibility layer
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] max-w-3xl">
                  Every website,
                  <br />
                  adapted for{' '}
                  <span className="text-primary">you</span>
                </h1>

                <p className="mt-6 text-lg sm:text-xl text-fg-secondary max-w-xl leading-relaxed">
                  Tell AccessiFix what you need once — larger text, simpler language,
                  better contrast — and it transforms any page to match.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="mt-10 flex flex-col sm:flex-row gap-3"
              >
                <button
                  onClick={() => setStep('profile')}
                  className="px-7 py-3.5 bg-primary text-white rounded-lg font-semibold text-base hover:bg-primary-hover transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Set up my profile
                </button>
                <button
                  onClick={() => {
                    setOnboarded();
                    router.push('/transform');
                  }}
                  className="px-7 py-3.5 bg-surface border border-border rounded-lg font-medium text-base text-fg-secondary hover:text-fg hover:border-border-strong transition-colors"
                >
                  Skip for now
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border"
              >
                {[
                  {
                    title: 'AI image descriptions',
                    desc: 'Generates meaningful alt text that describes what\'s in each image, not just its filename.',
                  },
                  {
                    title: 'Text simplification',
                    desc: 'Rewrites complex passages to plain language. Keeps the meaning, loses the jargon.',
                  },
                  {
                    title: 'Visual adaptation',
                    desc: 'Adjusts contrast, type size, spacing, and color for how you see.',
                  },
                ].map((f) => (
                  <div
                    key={f.title}
                    className="bg-surface p-6 sm:p-8"
                  >
                    <h3 className="font-display font-semibold text-base">{f.title}</h3>
                    <p className="mt-2 text-sm text-fg-secondary leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
            className="min-h-full flex flex-col py-12 px-6 sm:px-12 lg:px-20"
          >
            <div className="max-w-2xl w-full">
              <button
                onClick={() => setStep('hero')}
                className="mb-8 flex items-center gap-2 text-fg-tertiary hover:text-fg-secondary transition-colors text-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
                Back
              </button>

              <h2 className="font-display text-3xl font-bold tracking-tight">What do you need?</h2>
              <p className="text-fg-secondary mt-2 mb-10">
                Select everything that applies. You can change these any time from the settings panel.
              </p>

              <ProfileSelector profile={profile} onChange={setProfile} />

              <div className="mt-10 sticky bottom-0 pb-6 pt-4 bg-gradient-to-t from-bg via-bg to-transparent">
                <button
                  onClick={handleContinue}
                  className={`
                    w-full py-3.5 rounded-lg font-semibold text-base transition-all
                    ${hasAnySelection
                      ? 'bg-primary text-white hover:bg-primary-hover'
                      : 'bg-surface border border-border text-fg-secondary hover:border-border-strong'
                    }
                  `}
                >
                  {hasAnySelection ? 'Continue' : 'Continue without preferences'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
