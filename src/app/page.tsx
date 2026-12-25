'use client';

import { useRef, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView, useSpring, useTransform, useScroll, useMotionValueEvent } from 'framer-motion';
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
        </div>
      </div>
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
        </div>
      </div>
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

function EyeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BrainIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a7 7 0 017 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 01-2 2h-4a2 2 0 01-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 017-7z" />
      <path d="M9 21h6M10 17v4M14 17v4" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r="2" /><circle cx="17.5" cy="10.5" r="2" /><circle cx="8.5" cy="7.5" r="2" /><circle cx="6.5" cy="12.5" r="2" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7H17c2.8 0 5-2.2 5-5 0-4.9-4.5-9.4-10-9.4z" />
    </svg>
  );
}

export default function Landing() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 300));

  return (
    <main className="min-h-full">
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left"
        style={{ scaleX, background: 'var(--accent)' }}
      />
      <Navbar />

      <div style={{ maxWidth: '960px' }} className="mx-auto px-6 sm:px-10">

        {/* Hero */}
        <Section className="pt-20 sm:pt-32 pb-10" immediate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 items-center">
            <div>
              <motion.h1
                variants={fadeUp}
                className="tracking-[-0.02em] leading-[1.1]"
                style={{ fontSize: 'clamp(36px, 7vw, 64px)', fontWeight: 300 }}
              >
                AccessiFix
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-5 text-fg/70"
                style={{ fontSize: 'clamp(18px, 3vw, 24px)' }}
              >
                Paste any URL. AI rewrites the page for your vision, reading, or motor needs — better contrast, simpler language, larger targets. The internet, adapted to you.
              </motion.p>
              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
                <button
                  onClick={() => router.push('/setup')}
                  className="px-8 bg-accent text-white font-medium text-[15px] transition-colors hover:bg-accent-hover relative overflow-hidden"
                  style={{ height: '48px', borderRadius: '8px' }}
                >
                  <span className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)', transform: 'translateX(-100%)', animation: 'shimmer 3s infinite' }} />
                  Get started
                </button>
                <button
                  onClick={() => {
                    document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 text-fg border border-fg/30 font-medium text-[15px] transition-all hover:border-accent hover:text-accent"
                  style={{ height: '48px', borderRadius: '8px' }}
                >
                  See how it works
                </button>
              </motion.div>
              <motion.p variants={fadeUp} className="mt-4 text-muted text-[13px]">
                No account needed. Your profile stays on your device.
              </motion.p>
            </div>
            {/* Hero visual — browser mockup */}
            <motion.div variants={fadeUp} className="hidden sm:block">
              <div className="rounded-xl border border-line overflow-hidden shadow-lg">
                <div className="bg-surface px-4 py-2.5 flex items-center gap-2 border-b border-line">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-line" />
                    <div className="w-2.5 h-2.5 rounded-full bg-line" />
                    <div className="w-2.5 h-2.5 rounded-full bg-line" />
                  </div>
                  <div className="flex-1 text-center text-[11px] text-muted bg-bg rounded px-3 py-1 border border-line">example.com</div>
                </div>
                <div className="grid grid-cols-2 divide-x divide-line">
                  <div className="p-4 bg-surface/50">
                    <div className="text-[9px] uppercase tracking-widest text-muted mb-2">Before</div>
                    <div className="space-y-1.5">
                      <div className="h-1.5 bg-muted/20 rounded w-full" />
                      <div className="h-1.5 bg-muted/20 rounded w-4/5" />
                      <div className="h-1.5 bg-muted/10 rounded w-3/5" />
                      <div className="flex gap-1 mt-2">
                        <div className="w-8 h-8 rounded bg-muted/10 flex items-center justify-center">
                          <span className="text-[6px] text-muted">?</span>
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="h-1 bg-muted/15 rounded" />
                          <div className="h-1 bg-muted/10 rounded w-2/3" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-bg">
                    <div className="text-[9px] uppercase tracking-widest text-accent mb-2">After</div>
                    <div className="space-y-1.5">
                      <div className="h-2 bg-accent/20 rounded w-full" />
                      <div className="h-2 bg-accent/15 rounded w-3/4" />
                      <div className="flex gap-1 mt-2">
                        <div className="w-8 h-8 rounded bg-accent/10 border border-accent/20 flex items-center justify-center">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2"><path d="M5 13l4 4L19 7"/></svg>
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="h-1.5 bg-accent/20 rounded" />
                          <div className="h-1.5 bg-accent/15 rounded w-2/3" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </Section>

        {/* Animated stat */}
        <Section className="pb-20">
          <motion.div variants={fadeUp} className="py-16 border-y border-line">
            <div className="font-display leading-[1] overflow-hidden" style={{ fontSize: 'clamp(2.5rem, 10vw, 6rem)', fontWeight: 300 }}>
              <AnimatedNumber value={1000000000} suffix="+" />
            </div>
            <p className="mt-4 text-muted" style={{ fontSize: 'clamp(16px, 2.5vw, 20px)', maxWidth: '500px' }}>
              people live with disabilities. Most websites aren&apos;t built for them.
              AccessiFix transforms any page — instantly.
            </p>
          </motion.div>
        </Section>

        {/* Accent divider */}
        <Section className="pb-0">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="h-[2px] origin-left"
            style={{ background: 'linear-gradient(90deg, var(--accent), transparent)' }}
          />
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

        {/* Who this helps — scenario cards (not fake testimonials) */}
        <Section className="pb-20">
          <motion.h2
            variants={fadeUp}
            className="text-muted uppercase tracking-[0.1em] mb-10"
            style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            Who AccessiFix helps
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: <EyeIcon />,
                need: 'Low vision users',
                desc: 'Enlarged text, boosted contrast, and AI-generated image descriptions so every part of the page is readable.',
              },
              {
                icon: <BrainIcon />,
                need: 'Dyslexia',
                desc: 'Simplified language, OpenDyslexic font, clean layouts, and reduced visual clutter for comfortable reading.',
              },
              {
                icon: <PaletteIcon />,
                need: 'Color blind',
                desc: 'Adapted color palettes for protanopia, deuteranopia, and tritanopia. Labeled elements replace color-only signals.',
              },
            ].map((p) => (
              <motion.div
                key={p.need}
                variants={fadeUp}
                className="p-6 rounded-lg border border-line transition-all duration-200 hover:border-accent/40 hover:shadow-md hover:-translate-y-0.5 cursor-default"
              >
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  {p.icon}
                </div>
                <span className="text-fg font-medium text-[15px] block">{p.need}</span>
                <p className="text-muted leading-relaxed mt-2" style={{ fontSize: '14px' }}>
                  {p.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Credibility */}
        <Section className="pb-20">
          <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4 text-muted text-[12px]">
            <span className="px-3 py-1.5 rounded border border-line transition-colors hover:border-accent/30 hover:text-accent">Powered by Gemini AI</span>
            <span className="px-3 py-1.5 rounded border border-line transition-colors hover:border-accent/30 hover:text-accent">WCAG 2.1 guided</span>
            <span className="px-3 py-1.5 rounded border border-line transition-colors hover:border-accent/30 hover:text-accent">Open source</span>
            <span className="px-3 py-1.5 rounded border border-line transition-colors hover:border-accent/30 hover:text-accent">ForgeHacks 2026 &middot; AI for Social Good</span>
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

      {/* Back to top */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: scrolled ? 1 : 0, scale: scrolled ? 1 : 0.8 }}
        transition={{ duration: 0.2 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-6 right-6 w-10 h-10 rounded-full flex items-center justify-center border border-line bg-bg text-muted hover:text-accent hover:border-accent transition-colors z-50"
        style={{ pointerEvents: scrolled ? 'auto' : 'none' }}
        aria-label="Back to top"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </motion.button>
    </main>
  );
}
