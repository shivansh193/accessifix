'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileSelector from '@/components/ProfileSelector';
import ThemeToggle from '@/components/ThemeToggle';
import { AccessibilityProfile, DEFAULT_PROFILE } from '@/lib/types';
import { getProfile, saveProfile, isOnboarded, setOnboarded } from '@/lib/profile';

const spring = { type: 'spring' as const, stiffness: 300, damping: 30 };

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
        <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="h-full overflow-y-auto">
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <AnimatePresence mode="wait">
        {step === 'hero' ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Hero */}
            <section className="min-h-[100dvh] flex flex-col hero-glow">
              <div className="flex-1 flex items-center px-6 sm:px-12 lg:px-24">
                <div className="max-w-4xl w-full relative z-10">
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h1 className="text-[clamp(2.5rem,8vw,6.5rem)] font-800 leading-[0.92] tracking-[-0.04em]">
                      Make any
                      <br />
                      website{' '}
                      <span className="text-accent">accessible</span>
                    </h1>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 text-lg sm:text-xl text-muted max-w-lg leading-relaxed"
                  >
                    Tell AccessiFix how you read — it uses AI to rewrite,
                    describe, and reshape any page to fit.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-10 flex items-center gap-6"
                  >
                    <button
                      onClick={() => setStep('profile')}
                      className="px-8 py-4 bg-accent text-white rounded-full font-medium text-[15px] transition-all hover:bg-accent-hover hover:shadow-[0_0_40px_rgba(99,102,241,0.25)] active:scale-[0.97]"
                    >
                      Set up my profile
                    </button>
                    <button
                      onClick={() => {
                        setOnboarded();
                        router.push('/transform');
                      }}
                      className="text-muted hover:text-fg transition-colors text-[15px]"
                    >
                      Skip &rarr;
                    </button>
                  </motion.div>
                </div>
              </div>

              {/* Bento features */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="px-6 sm:px-12 lg:px-24 pb-16"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-4xl">
                  {[
                    {
                      title: 'Describe',
                      desc: 'AI writes alt text for every image, so screen readers and readers alike know what\'s shown.',
                      icon: (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
                        </svg>
                      ),
                    },
                    {
                      title: 'Simplify',
                      desc: 'Dense paragraphs become plain language. Technical jargon turns into words everyone understands.',
                      icon: (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>
                        </svg>
                      ),
                    },
                    {
                      title: 'Adapt',
                      desc: 'Font size, spacing, contrast, and click targets adjust to exactly what you need.',
                      icon: (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                        </svg>
                      ),
                    },
                  ].map((f, i) => (
                    <motion.div
                      key={f.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.55 + i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="group relative p-6 rounded-2xl border border-line bg-surface hover:border-line-strong hover:bg-surface-2 transition-all duration-300 cursor-default"
                    >
                      <div className="w-10 h-10 rounded-xl bg-accent-soft flex items-center justify-center text-accent mb-4 group-hover:scale-110 transition-transform duration-300">
                        {f.icon}
                      </div>
                      <h3 className="text-base font-700 tracking-[-0.01em] mb-2">{f.title}</h3>
                      <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            transition={spring}
            className="min-h-full py-16 px-6 sm:px-12 lg:px-24"
          >
            <div className="max-w-lg w-full">
              <button
                onClick={() => setStep('hero')}
                className="mb-12 inline-flex items-center gap-2 text-faint hover:text-muted transition-colors text-sm group"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-1"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
                Back
              </button>

              <h2 className="text-3xl sm:text-4xl font-800 tracking-[-0.03em] leading-tight">
                How do you
                <br />
                browse?
              </h2>
              <p className="text-muted mt-4 text-base leading-relaxed max-w-sm">
                Pick what applies. AccessiFix will adapt every page to match.
                You can change these later.
              </p>

              <div className="mt-10">
                <ProfileSelector profile={profile} onChange={setProfile} />
              </div>

              <div className="mt-12 sticky bottom-0 pb-8 pt-6 bg-gradient-to-t from-bg via-bg to-transparent">
                <motion.button
                  onClick={handleContinue}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    w-full py-4 rounded-full font-medium text-[15px] transition-all duration-200
                    ${hasAnySelection
                      ? 'bg-accent text-white hover:bg-accent-hover hover:shadow-[0_0_40px_rgba(99,102,241,0.2)]'
                      : 'bg-surface-2 text-muted border border-line hover:border-line-strong hover:text-fg'
                    }
                  `}
                >
                  {hasAnySelection ? 'Continue' : 'Continue without preferences'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
