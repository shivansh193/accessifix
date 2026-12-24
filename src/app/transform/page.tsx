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
            background: rgba(99, 102, 241, 0.06);
            border-left: 3px solid #6366f1;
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

      const transformedRes = await fetch('/api/apply-transforms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: pageData.html, profile, aiResults }),
      });
      if (!transformedRes.ok) throw new Error('Failed to apply transforms');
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
    elements.forEach(el => { readingHtml += el.outerHTML + '\n'; });
    if (!readingHtml.trim()) readingHtml = content.innerHTML;

    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600&display=swap" rel="stylesheet">
${profile.dyslexia ? '<link href="https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic-regular.min.css" rel="stylesheet">' : ''}
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: ${profile.dyslexia ? "'OpenDyslexic', " : "'Source Serif 4', "}'Georgia', serif;
  max-width: 640px; margin: 0 auto; padding: 48px 24px;
  line-height: ${profile.dyslexia ? '2' : '1.75'};
  font-size: ${profile.lowVision ? '20px' : '17px'};
  color: #1e293b; background: #fafaf9;
  letter-spacing: ${profile.dyslexia ? '0.04em' : 'normal'};
  word-spacing: ${profile.dyslexia ? '0.08em' : 'normal'};
}
h1,h2,h3,h4,h5,h6 { font-family: 'Outfit', system-ui, sans-serif; margin: 2em 0 0.6em; line-height: 1.25; color: #0f172a; }
h1 { font-size: 1.8em; } h2 { font-size: 1.4em; } h3 { font-size: 1.15em; }
p { margin: 1em 0; }
img { max-width: 100%; height: auto; border-radius: 6px; margin: 1.5em 0; }
ul, ol { padding-left: 1.4em; margin: 1em 0; } li { margin: 0.4em 0; }
blockquote { border-left: 3px solid #cbd5e1; padding-left: 1em; margin: 1.5em 0; color: #475569; }
a { color: #6366f1; text-decoration: underline; text-underline-offset: 2px; }
table { width: 100%; border-collapse: collapse; margin: 1.5em 0; font-size: 0.95em; }
td, th { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; }
th { background: #f8fafc; font-weight: 600; font-family: 'Outfit', system-ui, sans-serif; }
${profile.lowVision ? 'body { filter: contrast(1.15); }' : ''}
</style></head><body>${readingHtml}</body></html>`;
  }

  const activeCount = [
    profile.lowVision,
    profile.colorBlindness !== 'none',
    profile.dyslexia,
    profile.motorImpairment,
    profile.cognitiveAccessibility,
    profile.screenReader,
  ].filter(Boolean).length;

  const isLoading = state.status === 'fetching' || state.status === 'transforming';

  return (
    <div className="h-full flex flex-col bg-bg">
      {/* Header */}
      <header className="shrink-0 border-b border-border glass z-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <a href="/" className="flex items-center gap-2.5 shrink-0 mr-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-[#a78bfa] flex items-center justify-center shadow-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </div>
            <span className="font-display font-bold text-sm hidden sm:block tracking-tight">AccessiFix</span>
          </a>

          <form onSubmit={handleTransform} className="flex-1 flex gap-2 max-w-2xl">
            <div className="flex-1 relative">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-tertiary pointer-events-none">
                <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste any URL..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-bg border border-border text-sm placeholder:text-fg-tertiary focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                aria-label="Website URL"
              />
              {isLoading && (
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={!url.trim() || isLoading}
              className="h-9 px-5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:shadow-[0_0_16px_rgba(99,102,241,0.25)] shrink-0"
            >
              {isLoading ? 'Working...' : 'Transform'}
            </button>
          </form>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                showSettings
                  ? 'bg-primary text-white shadow-md'
                  : 'text-fg-secondary hover:text-fg hover:bg-surface-raised'
              }`}
              aria-label="Accessibility settings"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
              </svg>
              {activeCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-[10px] font-bold flex items-center justify-center text-black">
                  {activeCount}
                </span>
              )}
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
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="shrink-0 border-b border-border bg-surface overflow-hidden z-10"
          >
            <div className="max-w-2xl mx-auto px-6 py-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-lg font-semibold">Your profile</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-surface-raised text-fg-tertiary hover:text-fg-secondary transition-colors"
                  aria-label="Close settings"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <ProfileSelector profile={profile} onChange={updateProfile} />
              {state.status === 'done' && (
                <button
                  onClick={handleTransform}
                  className="mt-6 w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-all hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                >
                  Re-transform with new settings
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0">
        {state.status === 'idle' && (
          <div className="flex-1 flex items-center justify-center px-6 gradient-mesh">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-lg"
            >
              <div className="relative w-16 h-16 mx-auto mb-8">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 border border-border" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M2 12h20"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                  </svg>
                </div>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight mb-3">
                Paste a URL to transform
              </h2>
              <p className="text-sm text-fg-secondary leading-relaxed max-w-sm mx-auto">
                Enter any web address above. AccessiFix will fetch the page and
                adapt it to your accessibility profile.
              </p>

              <div className="mt-10 space-y-2 max-w-xs mx-auto">
                <p className="text-xs font-medium text-fg-tertiary mb-3 uppercase tracking-wider">Try an example</p>
                {[
                  { url: 'en.wikipedia.org/wiki/Web_accessibility', label: 'Wikipedia', sub: 'Web accessibility' },
                  { url: 'news.ycombinator.com', label: 'Hacker News', sub: 'Front page' },
                  { url: 'example.com', label: 'Example.com', sub: 'Simple test page' },
                ].map(ex => (
                  <button
                    key={ex.url}
                    onClick={() => setUrl(ex.url)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-surface border border-border hover:border-primary/30 hover:shadow-sm text-left transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-surface-raised flex items-center justify-center group-hover:bg-primary-subtle transition-colors shrink-0">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-fg-tertiary group-hover:text-primary transition-colors">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium group-hover:text-primary transition-colors">{ex.label}</div>
                      <div className="text-xs text-fg-tertiary">{ex.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {isLoading && (
          <div className="flex-1 flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center max-w-sm"
            >
              <div className="relative w-16 h-16 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-2 border-border" />
                <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <div className="absolute inset-3 rounded-full border border-primary/30 border-b-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                {state.status === 'fetching' ? 'Fetching page' : 'Transforming'}
              </h3>
              <p className="text-sm text-fg-secondary leading-relaxed">
                {state.status === 'fetching'
                  ? 'Downloading and parsing the page content...'
                  : 'AI is describing images, simplifying text, and optimizing the layout...'}
              </p>
            </motion.div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="flex-1 flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center max-w-sm"
            >
              <div className="w-14 h-14 rounded-2xl bg-danger-subtle flex items-center justify-center mx-auto mb-5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-danger">
                  <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">Something went wrong</h3>
              <p className="text-sm text-fg-secondary mb-6">{state.error}</p>
              <button
                onClick={() => setState(prev => ({ ...prev, status: 'idle', error: '' }))}
                className="px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-hover transition-colors"
              >
                Try again
              </button>
            </motion.div>
          </div>
        )}

        {state.status === 'done' && (
          <>
            {/* Toolbar */}
            <div className="shrink-0 border-b border-border bg-surface px-4 sm:px-6 h-11 flex items-center gap-4 overflow-x-auto">
              {/* Segmented control */}
              <div className="flex items-center bg-surface-raised rounded-lg p-0.5 border border-border">
                {(['transformed', 'original', 'split', 'reading'] as ViewMode[]).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                      viewMode === mode
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-fg-secondary hover:text-fg'
                    }`}
                  >
                    {mode === 'split' ? 'Compare' : mode}
                  </button>
                ))}
              </div>

              <div className="h-5 w-px bg-border" />

              <div className="flex items-center gap-2 text-xs text-fg-secondary truncate">
                <span className="font-semibold text-fg truncate max-w-[200px]">{state.pageTitle}</span>
                <span className="text-fg-tertiary">&middot;</span>
                <span>{state.transformsApplied.length} transforms applied</span>
              </div>

              {state.transformsApplied.length > 0 && (
                <div className="hidden lg:flex items-center gap-2 ml-auto">
                  {state.transformsApplied.map((t, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-success-subtle text-[11px] text-success font-medium">
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polyline points="20 6 9 17 4 12"/></svg>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Summary bar */}
            {state.summary && profile.cognitiveAccessibility && (
              <div className="shrink-0 border-b border-border bg-primary-subtle px-4 sm:px-6 py-3">
                <p className="text-xs leading-relaxed max-w-4xl">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-primary mr-2">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2a8 8 0 0 0-8 8c0 3.4 2.1 6.3 5 7.5V20a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2.5c2.9-1.2 5-4.1 5-7.5a8 8 0 0 0-8-8z"/></svg>
                    Summary
                  </span>
                  <span className="text-fg-secondary">{state.summary}</span>
                </p>
              </div>
            )}

            {/* Iframe viewer */}
            <div className={`flex-1 flex min-h-0 ${viewMode === 'split' ? 'flex-row' : ''}`}>
              {viewMode === 'split' && (
                <div className="flex-1 flex flex-col border-r border-border min-w-0">
                  <div className="shrink-0 px-3 py-1.5 bg-surface-raised border-b border-border text-[11px] font-semibold text-fg-tertiary uppercase tracking-wider text-center">Original</div>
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
                <div className={`flex-1 flex flex-col min-w-0`}>
                  {viewMode === 'split' && (
                    <div className="shrink-0 px-3 py-1.5 bg-surface-raised border-b border-border text-[11px] font-semibold text-primary uppercase tracking-wider text-center">Transformed</div>
                  )}
                  <div className={`flex-1 ${profile.colorBlindness !== 'none' ? `color-blind-${profile.colorBlindness}` : ''}`}>
                    <iframe
                      ref={iframeRef}
                      className="w-full h-full bg-white"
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
