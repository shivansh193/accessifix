'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '@/components/ThemeToggle';
import { getProfile, isOnboarded, saveProfile, clearOnboarding } from '@/lib/profile';
import { AccessibilityProfile, DEFAULT_PROFILE } from '@/lib/types';

type ViewMode = 'transformed' | 'original' | 'split' | 'reading';
type Status = 'idle' | 'loading' | 'error' | 'done';

interface TransformResult {
  transformedHtml: string;
  originalHtml: string;
  transforms: string[];
  summary: string;
}

export default function TransformPage() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<TransformResult | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('transformed');
  const [profile, setProfile] = useState<AccessibilityProfile>(DEFAULT_PROFILE);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isOnboarded()) setProfile(getProfile());
  }, []);

  const colorFilter = profile.colorBlindness !== 'none'
    ? `color-blind-${profile.colorBlindness}`
    : '';

  const handleTransform = useCallback(async () => {
    if (!url.trim()) return;
    setStatus('loading');
    setError('');
    setResult(null);

    try {
      const fetchRes = await fetch('/api/fetch-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      if (!fetchRes.ok) throw new Error('Failed to fetch the page');
      const { html: originalHtml } = await fetchRes.json();

      const transformRes = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: originalHtml, url: url.trim(), profile }),
      });
      if (!transformRes.ok) throw new Error('Transform failed');
      const { transforms, summary } = await transformRes.json();

      const applyRes = await fetch('/api/apply-transforms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: originalHtml, transforms, profile }),
      });
      if (!applyRes.ok) throw new Error('Failed to apply transforms');
      const { html: transformedHtml } = await applyRes.json();

      setResult({ transformedHtml, originalHtml, transforms, summary });
      setStatus('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setStatus('error');
    }
  }, [url, profile]);

  function writeIframe(ref: HTMLIFrameElement | null, html: string) {
    if (!ref) return;
    const doc = ref.contentDocument;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
    }
  }

  useEffect(() => {
    if (result && viewMode !== 'split') {
      const html = viewMode === 'original' ? result.originalHtml : result.transformedHtml;
      writeIframe(iframeRef.current, html);
    }
  }, [result, viewMode]);

  const activeTransformCount = [
    profile.lowVision,
    profile.dyslexia,
    profile.motorImpairment,
    profile.cognitiveAccessibility,
    profile.screenReader,
    profile.colorBlindness !== 'none',
  ].filter(Boolean).length;

  const extractReadableText = (html: string) => {
    const stripped = html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return stripped.slice(0, 5000);
  };

  return (
    <div className="h-full flex flex-col bg-bg">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-line bg-bg">
        <button
          onClick={() => { clearOnboarding(); window.location.href = '/'; }}
          className="flex items-center gap-2 flex-shrink-0 group"
        >
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 8v8M8 12h8"/>
            </svg>
          </div>
          <span className="font-display text-sm font-700 tracking-[-0.01em] hidden sm:inline group-hover:text-accent transition-colors">AccessiFix</span>
        </button>

        <div className="flex-1 flex items-center gap-2">
          <div className="flex-1 relative max-w-xl">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
            </svg>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTransform()}
              placeholder="Paste any URL..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface border border-line text-sm placeholder:text-faint focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
            />
          </div>
          <button
            onClick={handleTransform}
            disabled={!url.trim() || status === 'loading'}
            className="px-5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Transform
          </button>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-all ${settingsOpen ? 'bg-accent text-white' : 'text-muted hover:text-fg hover:bg-surface'}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 00-2 2v.18a2 2 0 01-1 1.73l-.43.25a2 2 0 01-2 0l-.15-.08a2 2 0 00-2.73.73l-.22.38a2 2 0 00.73 2.73l.15.1a2 2 0 011 1.72v.51a2 2 0 01-1 1.74l-.15.09a2 2 0 00-.73 2.73l.22.38a2 2 0 002.73.73l.15-.08a2 2 0 012 0l.43.25a2 2 0 011 1.73V20a2 2 0 002 2h.44a2 2 0 002-2v-.18a2 2 0 011-1.73l.43-.25a2 2 0 012 0l.15.08a2 2 0 002.73-.73l.22-.39a2 2 0 00-.73-2.73l-.15-.08a2 2 0 01-1-1.74v-.5a2 2 0 011-1.74l.15-.09a2 2 0 00.73-2.73l-.22-.38a2 2 0 00-2.73-.73l-.15.08a2 2 0 01-2 0l-.43-.25a2 2 0 01-1-1.73V4a2 2 0 00-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            {activeTransformCount > 0 && !settingsOpen && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-[10px] font-bold text-white flex items-center justify-center">
                {activeTransformCount}
              </span>
            )}
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Settings panel */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-b border-line overflow-hidden bg-surface"
          >
            <div className="p-4 max-w-xl">
              <div className="space-y-3">
                {[
                  { key: 'lowVision' as const, label: 'Low vision' },
                  { key: 'dyslexia' as const, label: 'Dyslexia' },
                  { key: 'motorImpairment' as const, label: 'Motor' },
                  { key: 'cognitiveAccessibility' as const, label: 'Cognitive' },
                  { key: 'screenReader' as const, label: 'Screen reader' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm">{item.label}</span>
                    <button
                      role="switch"
                      aria-checked={!!profile[item.key]}
                      onClick={() => {
                        const updated = { ...profile, [item.key]: !profile[item.key] };
                        setProfile(updated);
                        saveProfile(updated);
                      }}
                      className={`relative w-10 h-5 rounded-full transition-colors ${profile[item.key] ? 'bg-accent' : 'bg-line-strong'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${profile[item.key] ? 'translate-x-5' : ''}`} />
                    </button>
                  </label>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                {['none', 'protanopia', 'deuteranopia', 'tritanopia'].map((cv) => (
                  <button
                    key={cv}
                    onClick={() => {
                      const updated = { ...profile, colorBlindness: cv as AccessibilityProfile['colorBlindness'] };
                      setProfile(updated);
                      saveProfile(updated);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${profile.colorBlindness === cv ? 'bg-accent text-white' : 'bg-surface-2 text-muted hover:text-fg'}`}
                  >
                    {cv === 'none' ? 'Standard' : cv.charAt(0).toUpperCase() + cv.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className={`flex-1 overflow-hidden ${colorFilter}`}>
        {status === 'idle' && (
          <div className="h-full flex items-center justify-center dot-grid">
            <div className="text-center px-6 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-surface border border-line flex items-center justify-center mx-auto mb-6">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-faint">
                  <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
                </svg>
              </div>
              <h2 className="text-xl font-700 tracking-[-0.02em] font-display">Paste a URL to transform</h2>
              <p className="text-sm text-muted mt-2 max-w-xs mx-auto">
                AccessiFix will fetch the page and adapt it to your accessibility profile.
              </p>
              <div className="mt-8 space-y-2 max-w-xs mx-auto">
                {[
                  { name: 'Wikipedia', sub: 'Web accessibility', url: 'https://en.wikipedia.org/wiki/Web_accessibility' },
                  { name: 'Hacker News', sub: 'Front page', url: 'https://news.ycombinator.com' },
                  { name: 'Example.com', sub: 'Simple test page', url: 'https://example.com' },
                ].map((ex) => (
                  <button
                    key={ex.url}
                    onClick={() => { setUrl(ex.url); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-line hover:border-line-strong hover:bg-surface text-left transition-all group"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-faint group-hover:text-accent transition-colors flex-shrink-0">
                      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                    <div>
                      <span className="text-sm font-medium group-hover:text-accent transition-colors">{ex.name}</span>
                      <span className="text-xs text-faint block">{ex.sub}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {status === 'loading' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 mx-auto mb-4 relative">
                <div className="absolute inset-0 border-2 border-line rounded-full" />
                <div className="absolute inset-0 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-sm text-muted">Transforming page&hellip;</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center px-6 max-w-sm">
              <div className="w-12 h-12 rounded-2xl bg-red/10 flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-red"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>
              </div>
              <h3 className="font-display font-700 text-lg">Something went wrong</h3>
              <p className="text-sm text-muted mt-2">{error}</p>
              <button
                onClick={() => setStatus('idle')}
                className="mt-6 px-6 py-2 rounded-lg border border-line hover:border-line-strong text-sm transition-all"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {status === 'done' && result && (
          <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-line bg-bg">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-surface border border-line">
                {([
                  { key: 'transformed' as const, label: 'Transformed' },
                  { key: 'original' as const, label: 'Original' },
                  { key: 'split' as const, label: 'Split' },
                  { key: 'reading' as const, label: 'Reading' },
                ] as const).map((v) => (
                  <button
                    key={v.key}
                    onClick={() => setViewMode(v.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === v.key ? 'bg-bg shadow-sm text-fg' : 'text-muted hover:text-fg'}`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {result.transforms.length > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-green/10 text-green text-xs font-medium">
                    {result.transforms.length} transforms
                  </span>
                )}
                {result.summary && (
                  <button
                    onClick={() => setShowSummary(!showSummary)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${showSummary ? 'bg-accent text-white' : 'border border-line hover:border-line-strong text-muted hover:text-fg'}`}
                  >
                    Summary
                  </button>
                )}
                <button
                  onClick={() => { setStatus('idle'); setResult(null); setUrl(''); }}
                  className="px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-all"
                >
                  New transform
                </button>
              </div>
            </div>

            {/* Summary */}
            <AnimatePresence>
              {showSummary && result.summary && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-b border-line overflow-hidden bg-surface"
                >
                  <div className="p-4 text-sm text-muted max-w-2xl leading-relaxed">{result.summary}</div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* View */}
            <div className="flex-1 overflow-hidden">
              {viewMode === 'reading' ? (
                <div className="h-full overflow-y-auto p-8">
                  <div className="max-w-2xl mx-auto">
                    <article className="prose prose-sm max-w-none text-fg leading-relaxed [&_p]:mb-4">
                      {extractReadableText(result.transformedHtml)
                        .split(/\.\s+/)
                        .filter(Boolean)
                        .map((s, i) => (
                          <p key={i}>{s.trim()}{s.endsWith('.') ? '' : '.'}</p>
                        ))}
                    </article>
                  </div>
                </div>
              ) : viewMode === 'split' ? (
                <div className="h-full grid grid-cols-2 divide-x divide-line">
                  <div className="relative h-full">
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-medium bg-surface border border-line text-muted z-10">Original</span>
                    <iframe
                      ref={(el) => { if (el && result) writeIframe(el, result.originalHtml); }}
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin"
                      title="Original"
                    />
                  </div>
                  <div className="relative h-full">
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-medium bg-accent text-white z-10">Transformed</span>
                    <iframe
                      ref={(el) => { if (el && result) writeIframe(el, result.transformedHtml); }}
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin"
                      title="Transformed"
                    />
                  </div>
                </div>
              ) : (
                <iframe
                  ref={iframeRef}
                  className="w-full h-full border-0"
                  sandbox="allow-same-origin"
                  title={viewMode === 'original' ? 'Original page' : 'Transformed page'}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
