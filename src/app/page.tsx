'use client';

import { useRef, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView, useSpring, useTransform, MotionValue } from 'framer-motion';
import Navbar from '@/components/Navbar';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function Section({ children, className = '', immediate = false, id }: { children: React.ReactNode; className?: string; immediate?: boolean; id?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  return (
    <motion.section
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={immediate || inView ? 'visible' : 'hidden'}
      className={className}
      id={id}
    >
      {children}
    </motion.section>
  );
}

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const spring = useSpring(0, { duration: 2000 });
  const display = useTransform(spring, (v: number) => Math.round(v).toLocaleString());
  const [text, setText] = useState('0');

  useEffect(() => {
    if (inView) spring.set(value);
  }, [inView, spring, value]);

  useEffect(() => {
    const unsubscribe = display.on('change', (v: string) => setText(v));
    return unsubscribe;
  }, [display]);

  return <span ref={ref}>{text}{suffix}</span>;
}

function BeforeAfterSlider() {
  const [position, setPosition] = useState(50);
  return (
    <div className="relative rounded-lg overflow-hidden border border-line" style={{ height: '240px' }}>
      {/* "Before" side */}
      <div className="absolute inset-0 bg-surface p-5" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <div className="space-y-2.5">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-3">Original page</div>
          <p style={{ fontSize: '11px', lineHeight: 1.4, color: '#888' }}>
            The acquisition of subsidiaries pursuant to antitrust regulations necessitates compliance with fiduciary obligations under applicable jurisdictional frameworks.
          </p>
          <div className="flex gap-1.5 mt-3">
            <div className="w-12 h-12 rounded bg-line flex items-center justify-center">
              <span className="text-[8px] text-muted">No alt</span>
            </div>
            <div className="flex-1 space-y-1">
              <div className="h-1.5 bg-muted/15 rounded w-full" />
              <div className="h-1.5 bg-muted/15 rounded w-4/5" />
              <div className="h-1.5 bg-muted/10 rounded w-3/5" />
            </div>
          </div>
          <div className="mt-2 flex gap-1">
            <div className="w-4 h-4 rounded-sm" style={{ background: '#dc2626' }} />
            <div className="w-4 h-4 rounded-sm" style={{ background: '#16a34a' }} />
            <div className="w-4 h-4 rounded-sm text-[6px] text-white flex items-center justify-center" style={{ background: '#2563eb', fontSize: '5px' }}>Aa</div>
          </div>
        </div>
      </div>
      {/* "After" side */}
      <div className="absolute inset-0 bg-bg p-5" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
        <div className="space-y-2.5">
          <div className="text-[10px] uppercase tracking-widest text-accent mb-3">AccessiFix</div>
          <p style={{ fontSize: '14px', lineHeight: 1.8, fontWeight: 400 }}>
            When one company buys another, it must follow rules to keep competition fair.
          </p>
          <div className="flex gap-1.5 mt-3">
            <div className="w-12 h-12 rounded bg-accent/10 border border-accent/20 flex items-center justify-center">
              <span className="text-[7px] text-accent">Graph</span>
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="h-2 bg-accent/20 rounded w-full" />
              <div className="h-2 bg-accent/20 rounded w-3/4" />
            </div>
          </div>
          <div className="mt-2 flex gap-1">
            <div className="w-5 h-5 rounded-sm flex items-center justify-center" style={{ background: '#a16207' }}>
              <span style={{ fontSize: '5px', color: 'white' }}>P</span>
            </div>
            <div className="w-5 h-5 rounded-sm flex items-center justify-center" style={{ background: '#0d9488' }}>
              <span style={{ fontSize: '5px', color: 'white' }}>D</span>
            </div>
            <div className="w-5 h-5 rounded-sm flex items-center justify-center" style={{ background: '#6366f1' }}>
              <span style={{ fontSize: '5px', color: 'white' }}>T</span>
            </div>
          </div>
        </div>
      </div>
      {/* Slider handle */}
      <input
        type="range"
        min={10}
        max={90}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize z-10"
        aria-label="Before/after comparison slider"
      />
      <div className="absolute top-0 bottom-0 z-[5] pointer-events-none" style={{ left: `${position}%`, transform: 'translateX(-50%)' }}>
        <div className="w-0.5 h-full bg-accent" />
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-accent flex items-center justify-center shadow-lg">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M8 6l-4 6 4 6M16 6l4 6-4 6" /></svg>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const router = useRouter();

  return (
    <main className="min-h-full">
      <Navbar />

      <div style={{ maxWidth: '960px' }} className="mx-auto px-6 sm:px-10">

        {/* Hero */}
        <Section className="pt-20 sm:pt-32 pb-20" immediate>
          <motion.h1
            variants={fadeUp}
            className="tracking-[-0.02em] leading-[1.1]"
            style={{ fontSize: 'clamp(40px, 8vw, 72px)', fontWeight: 300 }}
          >
            AccessiFix
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-5 text-muted"
            style={{ fontSize: 'clamp(18px, 3vw, 24px)' }}
          >
            The internet, adapted to you.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
            <button
              onClick={() => router.push('/setup')}
              className="px-8 bg-accent text-white font-medium text-[15px] transition-colors hover:bg-accent-hover"
              style={{ height: '48px', borderRadius: '8px' }}
            >
              Get started
            </button>
            <button
              onClick={() => {
                document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 text-muted border border-line font-medium text-[15px] transition-colors hover:text-fg hover:border-fg/20"
              style={{ height: '48px', borderRadius: '8px' }}
            >
              See how it works
            </button>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-4 text-muted text-[13px]">
            No account needed. Your profile stays on your device.
          </motion.p>
        </Section>

        {/* Animated stat */}
        <Section className="pb-20">
          <motion.div variants={fadeUp} className="py-16 border-y border-line">
            <div className="font-display leading-[1]" style={{ fontSize: 'clamp(56px, 10vw, 96px)', fontWeight: 300 }}>
              <AnimatedNumber value={1000000000} suffix="+" />
            </div>
            <p className="mt-4 text-muted" style={{ fontSize: '20px', maxWidth: '500px' }}>
              people live with disabilities. Most websites aren&apos;t built for them.
              AccessiFix transforms any page — instantly.
            </p>
          </motion.div>
        </Section>

        {/* How it works */}
        <Section className="pb-20" id="demo">
          <motion.h2
            variants={fadeUp}
            className="text-muted uppercase tracking-[0.1em] mb-8"
            style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            How it works
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 sm:divide-x divide-y sm:divide-y-0 divide-line">
            {[
              { n: '1', title: 'Set your profile', desc: 'Tell us about your vision, reading, and motor needs. Takes 30 seconds.' },
              { n: '2', title: 'Paste any URL', desc: 'Enter the address of any webpage you want to read more comfortably.' },
              { n: '3', title: 'Read comfortably', desc: 'AI rewrites the page with better contrast, structure, and descriptions.' },
            ].map((step, i) => (
              <motion.div
                key={step.n}
                variants={fadeUp}
                className={`py-6 sm:py-0 ${i === 1 ? 'sm:px-8' : i === 2 ? 'sm:pl-8' : 'sm:pr-8'}`}
              >
                <span className="font-display block text-accent" style={{ fontSize: '36px', fontWeight: 300 }}>{step.n}</span>
                <span className="block mt-2 font-body font-semibold" style={{ fontSize: '16px' }}>{step.title}</span>
                <span className="block mt-1.5 text-muted leading-relaxed" style={{ fontSize: '14px' }}>{step.desc}</span>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Before/After Demo */}
        <Section className="pb-20">
          <motion.h2
            variants={fadeUp}
            className="text-muted uppercase tracking-[0.1em] mb-3"
            style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            Live preview
          </motion.h2>
          <motion.p variants={fadeUp} className="text-fg mb-6" style={{ fontSize: '28px', fontWeight: 300, fontFamily: 'var(--font-display)' }}>
            Drag to compare
          </motion.p>
          <motion.div variants={fadeUp}>
            <BeforeAfterSlider />
          </motion.div>
        </Section>

        {/* Feature showcase */}
        <Section className="pb-20">
          <motion.h2
            variants={fadeUp}
            className="text-muted uppercase tracking-[0.1em] mb-10"
            style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            Features
          </motion.h2>
          <div className="divide-y divide-line">
            {[
              {
                label: 'Alt text',
                title: 'AI-powered image descriptions',
                desc: 'Gemini AI scans images and generates descriptive alt text, making visual content accessible to screen readers and low-vision users.',
              },
              {
                label: 'Readability',
                title: 'Text that fits how you read',
                desc: 'Complex text is rewritten at an 8th-grade reading level. Jargon is removed. OpenDyslexic font and generous spacing are applied.',
              },
              {
                label: 'Color',
                title: 'Adapted for every kind of vision',
                desc: 'Colors are transformed for protanopia, deuteranopia, and tritanopia. Contrast is boosted. Focus rings are made clearly visible.',
              },
              {
                label: 'Motor',
                title: 'Larger targets, easier navigation',
                desc: 'All clickable elements are enlarged to 48px minimum. Focus order is improved. Keyboard navigation is enhanced throughout.',
              },
            ].map((feature) => (
              <motion.div
                key={feature.label}
                variants={fadeUp}
                className="py-8 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-4 sm:gap-8"
              >
                <span
                  className="text-accent uppercase tracking-[0.15em] font-medium"
                  style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
                >
                  {feature.label}
                </span>
                <div>
                  <span className="font-display block" style={{ fontSize: '24px', fontWeight: 300 }}>
                    {feature.title}
                  </span>
                  <span className="block mt-2 text-muted leading-relaxed" style={{ fontSize: '15px' }}>
                    {feature.desc}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Personas */}
        <Section className="pb-20">
          <motion.h2
            variants={fadeUp}
            className="text-muted uppercase tracking-[0.1em] mb-10"
            style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            Built for real people
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Maria', need: 'Low vision', quote: 'I can finally read the news without squinting at my screen. The text is bigger, the contrast is better, and images have descriptions.' },
              { name: 'James', need: 'Dyslexia', quote: 'The OpenDyslexic font and simpler sentences make a huge difference. I don\'t have to re-read paragraphs three times anymore.' },
              { name: 'Priya', need: 'Color blind', quote: 'Color-coded charts used to be useless to me. Now I can actually tell the difference between the data points.' },
            ].map((p) => (
              <motion.div
                key={p.name}
                variants={fadeUp}
                className="p-6 rounded-lg border border-line"
              >
                <p className="text-muted leading-relaxed" style={{ fontSize: '14px' }}>
                  &ldquo;{p.quote}&rdquo;
                </p>
                <div className="mt-4 pt-4 border-t border-line">
                  <span className="text-fg font-medium text-[14px]">{p.name}</span>
                  <span className="text-accent text-[12px] block mt-0.5">{p.need}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Credibility */}
        <Section className="pb-20">
          <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4 text-muted text-[12px]">
            <span className="px-3 py-1.5 rounded border border-line">Powered by Gemini AI</span>
            <span className="px-3 py-1.5 rounded border border-line">WCAG 2.1 guided</span>
            <span className="px-3 py-1.5 rounded border border-line">Open source</span>
            <span className="px-3 py-1.5 rounded border border-line">ForgeHacks 2026 · AI for Social Good</span>
          </motion.div>
        </Section>

        {/* Footer */}
        <footer className="pb-10 border-t border-line pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-muted text-[13px]">Making the web accessible for everyone.</p>
          <div className="flex items-center gap-6 text-[13px]">
            <a href="https://github.com/shivansh193/accessifix" target="_blank" rel="noopener" className="text-muted hover:text-fg transition-colors">GitHub</a>
            <a href="/transform" className="text-muted hover:text-fg transition-colors">Transform a page</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
