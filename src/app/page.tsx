'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView } from 'framer-motion';
import ThemeToggle from '@/components/ThemeToggle';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function Section({ children, className = '', immediate = false }: { children: React.ReactNode; className?: string; immediate?: boolean }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.section
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={immediate || inView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export default function Landing() {
  const router = useRouter();

  return (
    <main className="min-h-full">
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <div style={{ maxWidth: '960px' }} className="mx-auto px-6 sm:px-10">

        {/* Hero */}
        <Section className="pt-32 sm:pt-44 pb-24" immediate>
          <motion.h1
            variants={fadeUp}
            className="tracking-[-0.02em] leading-[1.1]"
            style={{ fontSize: '72px', fontWeight: 300 }}
          >
            AccessiFix
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-5 text-muted"
            style={{ fontSize: '24px' }}
          >
            The internet, adapted to you.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-10">
            <button
              onClick={() => router.push('/setup')}
              className="px-8 bg-accent text-white font-medium text-[15px] transition-colors hover:bg-accent-hover"
              style={{ height: '48px', borderRadius: '8px' }}
            >
              Get started
            </button>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-4 text-muted text-[13px]">
            No account needed. Your profile stays on your device.
          </motion.p>
        </Section>

        {/* Problem statement */}
        <Section className="pb-28" immediate>
          <motion.p
            variants={fadeUp}
            className="text-fg leading-[1.8]"
            style={{ fontSize: '20px', maxWidth: '600px' }}
          >
            1 billion people live with disabilities. Most websites aren't built for
            them. AccessiFix transforms any page to match your specific
            needs — instantly.
          </motion.p>
        </Section>

        {/* How it works */}
        <Section className="pb-28">
          <motion.h2
            variants={fadeUp}
            className="text-muted uppercase tracking-[0.1em] mb-12"
            style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            How it works
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x divide-y md:divide-y-0 divide-line">
            {[
              { n: '1', title: 'Set your profile', desc: 'Tell us about your vision, reading, and motor needs. Takes 30 seconds.' },
              { n: '2', title: 'Paste any URL', desc: 'Enter the address of any webpage you want to read more comfortably.' },
              { n: '3', title: 'Read comfortably', desc: 'AI rewrites the page with better contrast, structure, and descriptions.' },
            ].map((step, i) => (
              <motion.div
                key={step.n}
                variants={fadeUp}
                className={`py-8 md:py-0 ${i === 0 ? '' : ''} ${i === 1 ? 'md:px-10' : i === 2 ? 'md:pl-10' : 'md:pr-10'}`}
              >
                <span className="font-display block" style={{ fontSize: '48px', fontWeight: 300 }}>{step.n}</span>
                <span className="block mt-3 font-body font-semibold" style={{ fontSize: '16px' }}>{step.title}</span>
                <span className="block mt-2 text-muted leading-relaxed" style={{ fontSize: '14px' }}>{step.desc}</span>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Feature showcase */}
        <Section className="pb-28 divide-y divide-line">
          {[
            {
              label: 'Alt text',
              title: 'AI-powered image descriptions',
              illustration: (
                <div className="flex gap-3 items-end">
                  <div className="w-20 h-16 rounded bg-line" />
                  <div className="flex-1 space-y-2">
                    <div className="h-2 bg-muted/30 rounded w-full" />
                    <div className="h-2 bg-accent/40 rounded w-3/4" />
                    <div className="h-2 bg-muted/30 rounded w-1/2" />
                  </div>
                </div>
              ),
            },
            {
              label: 'Readability',
              title: 'Text that fits how you read',
              illustration: (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-muted" style={{ fontSize: '12px' }}>Before</span>
                    <div className="flex-1 space-y-1">
                      <div className="h-1.5 bg-muted/20 rounded w-full" />
                      <div className="h-1.5 bg-muted/20 rounded w-5/6" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-accent" style={{ fontSize: '12px' }}>After</span>
                    <div className="flex-1 space-y-2">
                      <div className="h-2.5 bg-accent/30 rounded w-full" />
                      <div className="h-2.5 bg-accent/30 rounded w-4/6" />
                    </div>
                  </div>
                </div>
              ),
            },
            {
              label: 'Color',
              title: 'Adapted for every kind of vision',
              illustration: (
                <div className="flex gap-2">
                  {['bg-red-400/60', 'bg-green-400/60', 'bg-blue-400/60'].map((c) => (
                    <div key={c} className="flex-1 flex flex-col gap-1.5">
                      <div className={`h-8 rounded ${c}`} />
                      <div className="h-8 rounded bg-accent/30" />
                    </div>
                  ))}
                </div>
              ),
            },
          ].map((feature) => (
            <motion.div
              key={feature.label}
              variants={fadeUp}
              className="py-12 grid grid-cols-1 md:grid-cols-2 gap-10 items-center"
            >
              <div>
                <span
                  className="text-muted uppercase tracking-[0.15em] block mb-3"
                  style={{ fontSize: '14px', fontFamily: 'var(--font-body)' }}
                >
                  {feature.label}
                </span>
                <span className="font-display block" style={{ fontSize: '32px', fontWeight: 300 }}>
                  {feature.title}
                </span>
              </div>
              <div className="p-6 rounded-lg bg-surface border border-line">
                {feature.illustration}
              </div>
            </motion.div>
          ))}
        </Section>

        {/* Footer */}
        <footer className="pb-12 text-center">
          <p className="text-muted" style={{ fontSize: '12px' }}>
            Built for ForgeHacks 2026 · AI for Social Good
          </p>
        </footer>
      </div>
    </main>
  );
}
