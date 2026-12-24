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
            background: rgba(67, 56, 202, 0.06);
            border-left: 3px solid #4338ca;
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
${profile.dyslexia ? '<link href="https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic-regular.min.css" rel="stylesheet">' : ''}
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: ${profile.dyslexia ? "'OpenDyslexic', " : "'Source Serif 4', "}'Georgia', serif;
  max-width: 640px; margin: 0 auto; padding: 48px 24px;
  line-height: ${profile.dyslexia ? '2' : '1.75'};
  font-size: ${profile.lowVision ? '20px' : '17px'};
  color: #292524; background: #fafaf9;
  letter-spacing: ${profile.dyslexia ? '0.04em' : 'normal'};
  word-spacing: ${profile.dyslexia ? '0.08em' : 'normal'};
}
h1,h2,h3,h4,h5,h6 { font-family: 'DM Sans', system-ui, sans-serif; margin: 2em 0 0.6em; line-height: 1.25; color: #1c1917; }
h1 { font-size: 1.8em; } h2 { font-size: 1.4em; } h3 { font-size: 1.15em; }
p { margin: 1em 0; }
img { max-width: 100%; height: auto; border-radius: 6px; margin: 1.5em 0; }
ul, ol { padding-left: 1.4em; margin: 1em 0; } li { margin: 0.4em 0; }
blockquote { border-left: 3px solid #d6d3d1; padding-left: 1em; margin: 1.5em 0; color: #57534e; }
a { color: #4338ca; text-decoration: underline; text-underline-offset: 2px; }
table { width: 100%; border-collapse: collapse; margin: 1.5em 0; font-size: 0.95em; }
td, th { border: 1px solid #e7e5e4; padding: 8px 12px; text-align: left; }
th { background: #f5f5f4; font-weight: 600; font-family: 'DM Sans', system-ui, sans-serif; }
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

  return (
    <div className="h-full flex flex-col bg-bg">
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-surface">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <a href="/" className="flex items-center gap-2.5 shrink-0 mr-1">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </div>
            <span className="font-display font-bold text-sm hidden sm:block">AccessiFix</span>
          </a>

          <form onSubmit={handleTransform} className="flex-1 flex gap-2 max-w-2xl">
            <div className="flex-1 relative">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste a URL"
                className="w-full h-9 px-3 rounded-md bg-bg border border-border text-sm placeholder:text-fg-tertiary focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition-all"
                aria-label="Website URL"
              />
              {state.status === 'fetching' && (
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={!url.trim() || state.status === 'fetching' || state.status === 'transforming'}
              className="h-9 px-4 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              {state.status === 'fetching' || state.status === 'transforming' ? 'Working...' : 'Transform'}
            </button>
          </form>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`relative w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${showSettings ? 'bg-primary-subtle border-primary/20 text-primary' : 'bg-surface border-border text-fg-secondary hover:text-fg hover:border-border-strong'}`}
              aria-label="Accessibility settings"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              {activeCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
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
            transition={{ duration: 0.2 }}
            className="shrink-0 border-b border-border bg-surface overflow-hidden"
          >
            <div className="max-w-xl mx-auto px-6 py-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-base font-semibold">Accessibility profile</h2>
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
                  className="mt-5 w-full py-2.5 rounded-lg bg-primary-subtle text-primary text-sm font-medium hover:bg-primary/15 transition-colors"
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
          <div className="flex-1 flex items-center justify-center px-6">
            <div className="text-center max-w-md">
              <div className="w-12 h-12 rounded-xl bg-surface-raised border border-border flex items-center justify-center mx-auto mb-5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-fg-tertiary">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M2 12h20"/>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
              </div>
              <h2 className="font-display text-xl font-semibold mb-2">Paste a URL to transform</h2>
              <p className="text-sm text-fg-secondary leading-relaxed">
                AccessiFix will fetch the page and adapt it to your accessibility profile.
              </p>

              <div className="mt-8 flex flex-col gap-1.5">
                {[
                  { url: 'en.wikipedia.org/wiki/Web_accessibility', label: 'Wikipedia — Web accessibility' },
                  { url: 'news.ycombinator.com', label: 'Hacker News' },
                  { url: 'example.com', label: 'Example.com' },
                ].map(ex => (
                  <button
                    key={ex.url}
                    onClick={() => setUrl(ex.url)}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-surface border border-border hover:border-border-strong text-left transition-colors group"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-fg-tertiary shrink-0"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    <span className="text-sm text-fg-secondary group-hover:text-fg transition-colors truncate">{ex.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {(state.status === 'fetching' || state.status === 'transforming') && (
          <div className="flex-1 flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center max-w-sm"
            >
              <div className="relative w-10 h-10 mx-auto mb-5">
                <div className="absolute inset-0 rounded-full border-2 border-border" />
                <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              </div>
              <h3 className="font-display font-semibold mb-1.5">
                {state.status === 'fetching' ? 'Fetching page' : 'Applying transformations'}
              </h3>
              <p className="text-sm text-fg-secondary">
                {state.status === 'fetching'
                  ? 'Downloading and parsing the page content'
                  : 'AI is generating descriptions, simplifying text, and optimizing structure'}
              </p>
            </motion.div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="flex-1 flex items-center justify-center px-6">
            <div className="text-center max-w-sm">
              <div className="w-10 h-10 rounded-xl bg-danger-subtle flex items-center justify-center mx-auto mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-danger"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              </div>
              <h3 className="font-display font-semibold mb-1.5">Could not transform page</h3>
              <p className="text-sm text-fg-secondary mb-5">{state.error}</p>
              <button
                onClick={() => setState(prev => ({ ...prev, status: 'idle', error: '' }))}
                className="px-5 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {state.status === 'done' && (
          <>
            {/* Toolbar */}
            <div className="shrink-0 border-b border-border bg-surface px-4 sm:px-6 h-10 flex items-center gap-3 overflow-x-auto">
              <div className="flex items-center bg-surface-raised rounded-md p-0.5 border border-border">
                {(['transformed', 'original', 'split', 'reading'] as ViewMode[]).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors capitalize ${
                      viewMode === mode
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-fg-secondary hover:text-fg'
                    }`}
                  >
                    {mode === 'split' ? 'Compare' : mode}
                  </button>
                ))}
              </div>

              <span className="h-4 w-px bg-border" />

              <span className="text-xs text-fg-secondary truncate">
                <span className="font-medium text-fg">{state.pageTitle}</span>
                {' '}&middot;{' '}
                {state.transformsApplied.length} transforms
              </span>

              {state.transformsApplied.length > 0 && (
                <>
                  <span className="h-4 w-px bg-border hidden sm:block" />
                  <div className="hidden sm:flex items-center gap-2">
                    {state.transformsApplied.map((t, i) => (
                      <span key={i} className="inline-flex items-center gap-1 text-[11px] text-success font-medium">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                        {t}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Summary bar */}
            {state.summary && profile.cognitiveAccessibility && (
              <div className="shrink-0 border-b border-border bg-primary-subtle px-4 sm:px-6 py-2.5">
                <p className="text-xs leading-relaxed">
                  <span className="font-semibold text-primary uppercase tracking-wide mr-2">Summary</span>
                  <span className="text-fg-secondary">{state.summary}</span>
                </p>
              </div>
            )}

            {/* Iframe viewer */}
            <div className={`flex-1 flex min-h-0 ${viewMode === 'split' ? 'flex-row' : ''}`}>
              {viewMode === 'split' && (
                <div className="flex-1 flex flex-col border-r border-border min-w-0">
                  <div className="shrink-0 px-3 py-1 bg-surface-raised border-b border-border text-[11px] font-medium text-fg-tertiary uppercase tracking-wider text-center">Original</div>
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
                <div className={`flex-1 flex flex-col min-w-0 ${viewMode === 'split' ? '' : ''}`}>
                  {viewMode === 'split' && (
                    <div className="shrink-0 px-3 py-1 bg-surface-raised border-b border-border text-[11px] font-medium text-primary uppercase tracking-wider text-center">Transformed</div>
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
