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
            className="min-h-full gradient-mesh"
          >
            <div className="min-h-full flex flex-col lg:flex-row">
              {/* Left: content */}
              <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-20 lg:py-0">
                <motion.div
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl"
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-subtle border border-primary/10 mb-8">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    <span className="text-xs font-medium text-primary tracking-wide">AI-powered accessibility</span>
                  </div>

                  <h1 className="font-display text-[2.75rem] sm:text-6xl lg:text-7xl font-800 tracking-[-0.03em] leading-[0.95]">
                    The web,
                    <br />
                    <span className="bg-gradient-to-r from-primary to-[#a78bfa] bg-clip-text text-transparent">
                      your way
                    </span>
                  </h1>

                  <p className="mt-7 text-lg text-fg-secondary leading-relaxed max-w-md">
                    Set your accessibility needs once. AccessiFix uses AI to
                    transform any webpage — rewriting text, describing images,
                    and adapting the layout to fit how you read.
                  </p>

                  <div className="mt-10 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => setStep('profile')}
                      className="group relative px-7 py-3.5 bg-primary text-white rounded-xl font-semibold text-base overflow-hidden transition-all hover:shadow-[0_0_32px_rgba(99,102,241,0.3)] hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <span className="relative z-10">Get started</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary-hover to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <button
                      onClick={() => {
                        setOnboarded();
                        router.push('/transform');
                      }}
                      className="px-7 py-3.5 rounded-xl font-medium text-base text-fg-secondary hover:text-fg transition-colors"
                    >
                      Skip setup &rarr;
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* Right: visual element */}
              <div className="hidden lg:flex flex-1 items-center justify-center p-12">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full max-w-md"
                >
                  {/* Abstract accessibility visualization */}
                  <div className="relative aspect-square">
                    {/* Outer ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-border opacity-40" />
                    <div className="absolute inset-4 rounded-full border border-border opacity-30" />
                    <div className="absolute inset-8 rounded-full border border-border opacity-20" />

                    {/* Orbiting dots representing different accessibility needs */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0"
                    >
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary shadow-[0_0_16px_rgba(99,102,241,0.5)]" />
                    </motion.div>
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-8"
                    >
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent shadow-[0_0_12px_rgba(245,158,11,0.5)]" />
                    </motion.div>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-4"
                    >
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-3.5 h-3.5 rounded-full bg-success shadow-[0_0_14px_rgba(16,185,129,0.5)]" />
                    </motion.div>

                    {/* Center eye icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-2xl bg-surface border border-border shadow-xl flex items-center justify-center">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Features strip at bottom */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="border-t border-border"
            >
              <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3">
                {[
                  { num: '01', title: 'Describe', desc: 'AI generates alt text for every image based on its visual content' },
                  { num: '02', title: 'Simplify', desc: 'Complex text is rewritten to plain language without losing meaning' },
                  { num: '03', title: 'Adapt', desc: 'Layout, contrast, and typography adjust to your specific needs' },
                ].map((f, i) => (
                  <div
                    key={f.num}
                    className={`px-6 sm:px-10 py-8 ${i < 2 ? 'sm:border-r border-b sm:border-b-0 border-border' : ''}`}
                  >
                    <span className="text-xs font-mono text-fg-tertiary">{f.num}</span>
                    <h3 className="font-display font-semibold text-lg mt-1">{f.title}</h3>
                    <p className="mt-2 text-sm text-fg-secondary leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-full flex flex-col py-12 px-6 sm:px-12 lg:px-20"
          >
            <div className="max-w-2xl w-full">
              <button
                onClick={() => setStep('hero')}
                className="mb-10 inline-flex items-center gap-2 text-fg-tertiary hover:text-fg transition-colors text-sm group"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-1"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
                Back
              </button>

              <div className="mb-10">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  How do you browse?
                </h2>
                <p className="text-fg-secondary mt-3 text-lg">
                  Select what applies. We&apos;ll adapt every page to match.
                </p>
              </div>

              <ProfileSelector profile={profile} onChange={setProfile} />

              <div className="mt-12 sticky bottom-0 pb-6 pt-6 bg-gradient-to-t from-bg via-bg to-transparent">
                <button
                  onClick={handleContinue}
                  className={`
                    w-full py-4 rounded-xl font-semibold text-base transition-all
                    ${hasAnySelection
                      ? 'bg-primary text-white hover:shadow-[0_0_32px_rgba(99,102,241,0.25)] hover:scale-[1.01] active:scale-[0.99]'
                      : 'bg-surface-raised border border-border text-fg-secondary hover:border-border-strong'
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
