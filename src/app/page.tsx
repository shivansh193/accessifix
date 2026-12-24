'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProfileSelector from '@/components/ProfileSelector';
import ThemeToggle from '@/components/ThemeToggle';
import { AccessibilityProfile, DEFAULT_PROFILE } from '@/lib/types';
import { getProfile, saveProfile, isOnboarded, setOnboarded } from '@/lib/profile';

export default function Home() {
  const router = useRouter();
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

  if (!loaded) return null;

  return (
    <main
      className="min-h-full"
      style={{ animation: 'fadeIn 0.3s ease-out' }}
    >
      <style>{`@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }`}</style>

      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <div className="max-w-lg mx-auto px-6 py-20 sm:py-28">
        <h1
          className="leading-[1.15] tracking-[-0.02em]"
          style={{ fontSize: '56px' }}
        >
          Make any website
          <br />
          work for you
        </h1>

        <p className="mt-6 text-muted max-w-md">
          Tell AccessiFix what you need. It uses AI to rewrite, describe,
          and reshape any page to fit how you read.
        </p>

        <div className="mt-14">
          <h2 className="text-xl mb-2" style={{ fontWeight: 400 }}>
            Your accessibility needs
          </h2>
          <p className="text-muted text-[13px] mb-6">
            Select what applies. You can change these later in settings.
          </p>

          <ProfileSelector profile={profile} onChange={setProfile} />
        </div>

        <div className="mt-12">
          <button
            onClick={handleContinue}
            className="w-full py-3.5 bg-accent text-white rounded-lg font-medium text-[15px] transition-colors hover:bg-accent-hover"
            style={{ minHeight: '48px' }}
          >
            Continue
          </button>
          <button
            onClick={() => {
              setOnboarded();
              router.push('/transform');
            }}
            className="w-full mt-3 py-3 text-muted text-[13px] hover:text-fg transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </main>
  );
}
