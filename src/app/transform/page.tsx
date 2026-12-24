'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '@/components/ThemeToggle';
import ProfileSelector from '@/components/ProfileSelector';
import { AccessibilityProfile, DEFAULT_PROFILE } from '@/lib/types';
import { getProfile, saveProfile } from '@/lib/profile';

type ViewMode = 'transformed' | 'original' | 'reading' | 'split';

interface TransformState {
  status: 'idle' | 'fetching' | 'transforming' | 'done' | 'error';
  originalHtml: string;
  transformedHtml: string;
  pageTitle: string;
  url: string;
  summary: string;
  transformsApplied: string[];
  error: string;
}

export default function TransformPage() {
  const [url, setUrl] = useState('');
  const [profile, setProfile] = useState<AccessibilityProfile>(DEFAULT_PROFILE);
  const [showSettings, setShowSettings] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('transformed');
  const [state, setState] = useState<TransformState>({
    status: 'idle',
    originalHtml: '',
    transformedHtml: '',
    pageTitle: '',
    url: '',
    summary: '',
    transformsApplied: [],
    error: '',
  });
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const originalIframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setProfile(getProfile());
  }, []);

  function updateProfile(p: AccessibilityProfile) {
    setProfile(p);
    saveProfile(p);
  }

  const writeToIframe = useCallback((iframe: HTMLIFrameElement | null, html: string, applyAccessStyles: boolean) => {
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;

    let styledHtml = html;
    if (applyAccessStyles) {
      const accessStyles = `
        <style>
          @import url('https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic-regular.min.css');

          .accessifix-high-contrast { filter: contrast(1.3); }
          .accessifix-large-text * { font-size: 120% !important; line-height: 1.6 !important; }
          .accessifix-dyslexic * {
            font-family: 'OpenDyslexic', sans-serif !important;
            letter-spacing: 0.12em !important;
            word-spacing: 0.16em !important;
            line-height: 1.8 !important;
          }
          .accessifix-large-targets a,
          .accessifix-large-targets button,
          .accessifix-large-targets [role="button"],
          .accessifix-large-targets input,
          .accessifix-large-targets select,
          .accessifix-large-targets textarea {
            min-height: 48px !important;
            min-width: 48px !important;
            padding: 12px 16px !important;
          }
          .accessifix-reduced-clutter aside,
          .accessifix-reduced-clutter [role="complementary"],
          .accessifix-reduced-clutter .sidebar,
          .accessifix-reduced-clutter .ad,
          .accessifix-reduced-clutter .advertisement {
            opacity: 0.3 !important;
          }
          .accessifix-simplified {
            background: rgba(16, 185, 129, 0.08);
            border-left: 3px solid #10b981;
            padding-left: 8px;
          }
        </style>
      `;
      styledHtml = styledHtml.replace('</head>', accessStyles + '</head>');
    }

    doc.open();
    doc.write(styledHtml);
    doc.close();
  }, []);

  useEffect(() => {
    if (state.status !== 'done') return;
    writeToIframe(iframeRef.current, state.transformedHtml, true);
    if (viewMode === 'split' || viewMode === 'original') {
      writeToIframe(originalIframeRef.current, state.originalHtml, false);
    }
  }, [state.status, state.transformedHtml, state.originalHtml, viewMode, writeToIframe]);

  async function handleTransform(e?: React.FormEvent) {
    e?.preventDefault();
    if (!url.trim()) return;

    setState(prev => ({ ...prev, status: 'fetching', error: '' }));

    try {
      const fetchRes = await fetch('/api/fetch-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!fetchRes.ok) {
        const err = await fetchRes.json();
        throw new Error(err.error || 'Failed to fetch page');
      }

      const pageData = await fetchRes.json();
      setState(prev => ({
        ...prev,
        status: 'transforming',
        originalHtml: pageData.html,
        pageTitle: pageData.title,
        url: pageData.url,
      }));

      const transformRes = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          images: pageData.images,
          textBlocks: pageData.textBlocks,
          html: pageData.html,
        }),
      });

      if (!transformRes.ok) {
        const err = await transformRes.json();
        throw new Error(err.error || 'Transform failed');
      }

      const aiResults = await transformRes.json();

      // Apply transforms client-side using the AI results
      const transformedRes = await fetch('/api/apply-transforms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html: pageData.html,
          profile,
          aiResults,
        }),
      });

      if (!transformedRes.ok) {
        throw new Error('Failed to apply transforms');
      }

      const { html: transformedHtml, transformsApplied } = await transformedRes.json();

      setState(prev => ({
        ...prev,
        status: 'done',
        transformedHtml,
        summary: aiResults.summary || '',
        transformsApplied,
      }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        status: 'error',
        error: err instanceof Error ? err.message : 'Something went wrong',
      }));
    }
  }

  function extractReadingContent(html: string): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const main = doc.querySelector('main, [role="main"], article, .content, #content');
    const content = main || doc.body;

    const elements = content.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, figure, img, table');
    let readingHtml = '';

    elements.forEach(el => {
      readingHtml += el.outerHTML + '\n';
    });

    if (!readingHtml.trim()) {
      readingHtml = content.innerHTML;
    }

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <style>
          @import url('https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic-regular.min.css');
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: ${profile.dyslexia ? "'OpenDyslexic', " : ''}Georgia, 'Times New Roman', serif;
            max-width: 680px;
            margin: 0 auto;
            padding: 40px 24px;
            line-height: ${profile.dyslexia ? '2' : '1.8'};
            font-size: ${profile.lowVision ? '20px' : '18px'};
            color: #1a1a2e;
            background: #fefefe;
            letter-spacing: ${profile.dyslexia ? '0.05em' : 'normal'};
            word-spacing: ${profile.dyslexia ? '0.1em' : 'normal'};
          }
          h1, h2, h3, h4, h5, h6 {
            font-family: ${profile.dyslexia ? "'OpenDyslexic', " : ''}system-ui, sans-serif;
            margin: 1.5em 0 0.5em;
            line-height: 1.3;
          }
          h1 { font-size: 2em; }
          h2 { font-size: 1.5em; border-bottom: 2px solid #e0e0e0; padding-bottom: 0.3em; }
          h3 { font-size: 1.25em; }
          p { margin: 1em 0; }
          img { max-width: 100%; height: auto; border-radius: 8px; margin: 1em 0; }
          ul, ol { padding-left: 1.5em; margin: 1em 0; }
          li { margin: 0.5em 0; }
          blockquote {
            border-left: 4px solid #0d9488;
            padding-left: 1em;
            margin: 1em 0;
            color: #555;
            font-style: italic;
          }
          a { color: #0d9488; text-decoration: underline; }
          table { width: 100%; border-collapse: collapse; margin: 1em 0; }
          td, th { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
          th { background: #f5f5f5; font-weight: 600; }
          ${profile.lowVision ? 'body { filter: contrast(1.2); }' : ''}
        </style>
      </head>
      <body>${readingHtml}</body>
      </html>
    `;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4"/>
                <path d="M12 8h.01"/>
              </svg>
            </div>
            <span className="font-bold text-lg hidden sm:block">AccessiFix</span>
          </a>

          <form onSubmit={handleTransform} className="flex-1 flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste any URL — e.g. wikipedia.org/wiki/Accessibility"
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-base transition-all"
                aria-label="Website URL"
              />
              {state.status === 'fetching' && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={!url.trim() || state.status === 'fetching' || state.status === 'transforming'}
              className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              {state.status === 'fetching' ? 'Fetching...' : state.status === 'transforming' ? 'Transforming...' : 'Transform'}
            </button>
          </form>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-border transition-colors"
              aria-label="Accessibility settings"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
              </svg>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-border bg-surface overflow-hidden"
          >
            <div className="max-w-2xl mx-auto px-6 py-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Your Accessibility Profile</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-1.5 rounded-lg hover:bg-surface-hover"
                  aria-label="Close settings"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <ProfileSelector profile={profile} onChange={updateProfile} />
              {state.status === 'done' && (
                <button
                  onClick={handleTransform}
                  className="mt-4 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors"
                >
                  Re-transform with new settings
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {state.status === 'idle' && (
          <div className="flex-1 flex items-center justify-center px-6">
            <div className="text-center max-w-lg">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M2 12h20"/>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-3">Paste any URL to get started</h2>
              <p className="text-muted text-lg">
                AccessiFix will fetch the page and transform it based on your accessibility profile.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { url: 'en.wikipedia.org/wiki/Web_accessibility', label: 'Wikipedia article' },
                  { url: 'news.ycombinator.com', label: 'Hacker News' },
                  { url: 'example.com', label: 'Example.com' },
                  { url: 'bbc.com/news', label: 'BBC News' },
                ].map(ex => (
                  <button
                    key={ex.url}
                    onClick={() => { setUrl(ex.url); }}
                    className="px-4 py-3 rounded-xl bg-surface border border-border hover:border-primary/40 hover:bg-surface-hover text-left transition-all group"
                  >
                    <div className="text-sm font-medium group-hover:text-primary transition-colors">{ex.label}</div>
                    <div className="text-xs text-muted mt-0.5 truncate">{ex.url}</div>
                  </button>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-2 justify-center">
                {profile.lowVision && <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">Low Vision</span>}
                {profile.colorBlindness !== 'none' && <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{profile.colorBlindness}</span>}
                {profile.dyslexia && <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">Dyslexia</span>}
                {profile.motorImpairment && <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">Motor</span>}
                {profile.cognitiveAccessibility && <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">Cognitive</span>}
                {profile.screenReader && <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">Screen Reader</span>}
              </div>
            </div>
          </div>
        )}

        {(state.status === 'fetching' || state.status === 'transforming') && (
          <div className="flex-1 flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="relative w-16 h-16 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-border" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                {state.status === 'fetching' ? 'Fetching page...' : 'Applying AI transformations...'}
              </h3>
              <p className="text-muted">
                {state.status === 'fetching'
                  ? 'Downloading and parsing the webpage'
                  : 'Generating image descriptions, simplifying text, optimizing structure'}
              </p>

              {state.status === 'transforming' && (
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  {profile.lowVision && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm">Enhancing contrast...</motion.span>}
                  {profile.cognitiveAccessibility && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm">Simplifying text...</motion.span>}
                  {(profile.lowVision || profile.screenReader) && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm">Describing images...</motion.span>}
                  {profile.screenReader && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm">Adding ARIA labels...</motion.span>}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="flex-1 flex items-center justify-center px-6">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-500"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Could not transform page</h3>
              <p className="text-muted mb-4">{state.error}</p>
              <button onClick={() => setState(prev => ({ ...prev, status: 'idle', error: '' }))} className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium">
                Try Again
              </button>
            </div>
          </div>
        )}

        {state.status === 'done' && (
          <>
            {/* Toolbar */}
            <div className="border-b border-border bg-surface px-4 sm:px-6 py-2 flex items-center gap-3 overflow-x-auto">
              <div className="flex items-center gap-1 bg-background rounded-lg p-1 border border-border">
                {(['transformed', 'original', 'split', 'reading'] as ViewMode[]).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                      viewMode === mode ? 'bg-primary text-white' : 'hover:bg-surface-hover'
                    }`}
                  >
                    {mode === 'split' ? 'Before/After' : mode}
                  </button>
                ))}
              </div>

              <div className="h-5 w-px bg-border" />

              <div className="flex items-center gap-2 text-sm text-muted">
                <span className="font-medium text-foreground truncate max-w-[200px]">{state.pageTitle}</span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline">{state.transformsApplied.length} transforms applied</span>
              </div>

              {profile.colorBlindness !== 'none' && viewMode === 'transformed' && (
                <>
                  <div className="h-5 w-px bg-border" />
                  <span className="text-xs px-2 py-1 rounded-full bg-accent/10 text-accent font-medium">
                    {profile.colorBlindness} filter active
                  </span>
                </>
              )}
            </div>

            {/* Transform summary */}
            {state.transformsApplied.length > 0 && (
              <div className="bg-primary/5 border-b border-primary/10 px-4 sm:px-6 py-2">
                <div className="flex flex-wrap gap-2">
                  {state.transformsApplied.map((t, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Page summary for cognitive accessibility */}
            {state.summary && profile.cognitiveAccessibility && (
              <div className="bg-emerald-50 dark:bg-emerald-900/10 border-b border-emerald-200 dark:border-emerald-800 px-4 sm:px-6 py-3">
                <div className="flex items-start gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">Summary</span>
                  <p className="text-sm text-emerald-800 dark:text-emerald-300">{state.summary}</p>
                </div>
              </div>
            )}

            {/* Iframe viewer */}
            <div className={`flex-1 flex ${viewMode === 'split' ? 'flex-row' : ''}`}>
              {viewMode === 'split' && (
                <div className="flex-1 flex flex-col border-r border-border">
                  <div className="px-3 py-1.5 bg-surface border-b border-border text-xs font-medium text-muted text-center">Original</div>
                  <iframe
                    ref={originalIframeRef}
                    className="flex-1 w-full bg-white"
                    sandbox="allow-same-origin"
                    title="Original page"
                  />
                </div>
              )}
              {viewMode === 'original' ? (
                <iframe
                  ref={originalIframeRef}
                  className="flex-1 w-full bg-white"
                  sandbox="allow-same-origin"
                  title="Original page"
                />
              ) : viewMode === 'reading' ? (
                <iframe
                  ref={(el) => {
                    if (el) writeToIframe(el, extractReadingContent(state.transformedHtml), false);
                  }}
                  className="flex-1 w-full bg-white"
                  sandbox="allow-same-origin"
                  title="Reading mode"
                />
              ) : (
                <div className={`flex-1 flex flex-col ${viewMode === 'split' ? '' : ''}`}>
                  {viewMode === 'split' && (
                    <div className="px-3 py-1.5 bg-surface border-b border-border text-xs font-medium text-primary text-center">Transformed</div>
                  )}
                  <div className={`flex-1 ${profile.colorBlindness !== 'none' ? `color-blind-${profile.colorBlindness}` : ''}`}>
                    <iframe
                      ref={iframeRef}
                      className="w-full h-full bg-white"
                      style={{ minHeight: '100%' }}
                      sandbox="allow-same-origin"
                      title="Transformed page"
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
