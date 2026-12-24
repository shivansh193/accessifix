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
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <AnimatePresence mode="wait">
        {step === 'hero' ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="min-h-screen flex flex-col items-center justify-center px-6"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.8 }}
              className="text-center max-w-2xl"
            >
              <div className="mb-8 inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium text-primary">AI-Powered Accessibility</span>
              </div>

              <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
                The Internet,{' '}
                <span className="bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent">
                  Accessible
                </span>{' '}
                For You
              </h1>

              <p className="mt-6 text-xl text-muted max-w-lg mx-auto leading-relaxed">
                Set your accessibility needs once. AccessiFix transforms any webpage to work for you —
                powered by AI that understands what you need.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep('profile')}
                  className="px-8 py-4 bg-primary text-white rounded-2xl font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-shadow"
                >
                  Set Up My Profile
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setOnboarded();
                    router.push('/transform');
                  }}
                  className="px-8 py-4 bg-surface border-2 border-border rounded-2xl font-semibold text-lg hover:border-primary/40 transition-colors"
                >
                  Skip for Now
                </motion.button>
              </div>

              <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
                {[
                  { icon: '🎯', title: 'Personal', desc: 'Tailored to your specific accessibility needs' },
                  { icon: '🤖', title: 'AI-Powered', desc: 'Smart image descriptions, text simplification, and more' },
                  { icon: '🌐', title: 'Any Website', desc: 'Paste any URL and get an accessible version instantly' },
                ].map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.15 }}
                    className="p-5 rounded-2xl bg-surface border border-border"
                  >
                    <span className="text-2xl">{f.icon}</span>
                    <h3 className="font-semibold mt-2">{f.title}</h3>
                    <p className="text-sm text-muted mt-1">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center py-12 px-6"
          >
            <div className="w-full max-w-2xl">
              <button
                onClick={() => setStep('hero')}
                className="mb-6 flex items-center gap-2 text-muted hover:text-foreground transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
                Back
              </button>

              <h2 className="text-3xl font-bold">What do you need?</h2>
              <p className="text-muted mt-2 mb-8">
                Select all that apply. You can always change these later.
              </p>

              <ProfileSelector profile={profile} onChange={setProfile} />

              <div className="mt-8 flex gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleContinue}
                  className={`
                    flex-1 py-4 rounded-2xl font-semibold text-lg transition-all
                    ${hasAnySelection
                      ? 'bg-primary text-white shadow-lg shadow-primary/25'
                      : 'bg-surface border-2 border-border text-muted'
                    }
                  `}
                >
                  {hasAnySelection ? 'Continue' : 'Continue Without Preferences'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
