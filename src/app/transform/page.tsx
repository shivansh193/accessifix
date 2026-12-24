'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
    if (doc) { doc.open(); doc.write(html); doc.close(); }
  }

  useEffect(() => {
    if (result && viewMode !== 'split') {
      const html = viewMode === 'original' ? result.originalHtml : result.transformedHtml;
      writeIframe(iframeRef.current, html);
    }
  }, [result, viewMode]);

  const activeTransformCount = [
    profile.lowVision, profile.dyslexia, profile.motorImpairment,
    profile.cognitiveAccessibility, profile.screenReader,
    profile.colorBlindness !== 'none',
  ].filter(Boolean).length;

  const extractReadableText = (html: string) => {
    return html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 5000);
  };

  return (
    <div className="h-full flex flex-col bg-bg">
      {/* Progress bar */}
      {status === 'loading' && (
        <div className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-surface overflow-hidden">
          <div
            className="h-full bg-accent"
            style={{
              animation: 'progress 2s ease-in-out infinite',
              transformOrigin: 'left',
            }}
          />
          <style>{`@keyframes progress { 0% { transform: translateX(-100%) scaleX(0.4) } 50% { transform: translateX(0%) scaleX(0.6) } 100% { transform: translateX(100%) scaleX(0.4) } }`}</style>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center gap-4 px-6 py-4 border-b border-line">
        <button
          onClick={() => { clearOnboarding(); window.location.href = '/setup'; }}
          className="flex-shrink-0 font-display text-[15px] hover:opacity-70 transition-opacity"
          style={{ fontWeight: 400 }}
        >
          AccessiFix
        </button>

        <div className="flex-1" />

        <button
          onClick={() => setSettingsOpen(!settingsOpen)}
          className="text-[13px] font-medium text-muted hover:text-fg transition-colors"
          style={{ minHeight: '44px', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          Settings
          {activeTransformCount > 0 && (
            <span className="text-[11px] text-muted">({activeTransformCount})</span>
          )}
        </button>
        <ThemeToggle />
      </header>

      {/* Settings panel */}
      {settingsOpen && (
        <div className="border-b border-line px-6 py-5">
          <div className="max-w-lg space-y-3">
            {[
              { key: 'lowVision' as const, label: 'Low vision' },
              { key: 'dyslexia' as const, label: 'Dyslexia' },
              { key: 'motorImpairment' as const, label: 'Motor impairment' },
              { key: 'cognitiveAccessibility' as const, label: 'Cognitive' },
              { key: 'screenReader' as const, label: 'Screen reader' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <span className="text-[15px]">{item.label}</span>
                <button
                  role="switch"
                  aria-checked={!!profile[item.key]}
                  onClick={() => {
                    const updated = { ...profile, [item.key]: !profile[item.key] };
                    setProfile(updated);
                    saveProfile(updated);
                  }}
                  className="relative flex-shrink-0 transition-colors duration-200"
                  style={{
                    width: '44px', height: '24px', borderRadius: '12px',
                    backgroundColor: profile[item.key] ? 'var(--accent)' : '#D4D4D4',
                  }}
                >
                  <span
                    className="absolute top-0.5 left-0.5 bg-white rounded-full shadow-sm transition-transform duration-200"
                    style={{ width: '20px', height: '20px', transform: profile[item.key] ? 'translateX(20px)' : 'translateX(0)' }}
                  />
                </button>
              </div>
            ))}
            <div className="pt-2 flex gap-2">
              {(['none', 'protanopia', 'deuteranopia', 'tritanopia'] as const).map((cv) => (
                <button
                  key={cv}
                  onClick={() => {
                    const updated = { ...profile, colorBlindness: cv };
                    setProfile(updated);
                    saveProfile(updated);
                  }}
                  className="px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors"
                  style={{
                    backgroundColor: profile.colorBlindness === cv ? 'var(--accent)' : 'var(--surface)',
                    color: profile.colorBlindness === cv ? '#FFFFFF' : 'var(--fg)',
                    border: profile.colorBlindness === cv ? 'none' : '1px solid var(--line)',
                  }}
                >
                  {cv === 'none' ? 'Standard' : cv.charAt(0).toUpperCase() + cv.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* URL input */}
      <div className="px-6 py-4 border-b border-line">
        <div className="flex gap-3 max-w-3xl mx-auto">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTransform()}
            placeholder="Paste any URL..."
            className="flex-1 px-4 bg-bg border border-line rounded-lg text-[15px] placeholder:text-muted transition-colors"
            style={{ height: '48px', outline: 'none' }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--line)'}
          />
          <button
            onClick={handleTransform}
            disabled={!url.trim() || status === 'loading'}
            className="px-6 bg-accent text-white rounded-lg font-medium text-[15px] transition-colors hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ height: '48px', minWidth: '110px' }}
          >
            Transform
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`flex-1 overflow-hidden ${colorFilter}`}>
        {status === 'idle' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center px-6 max-w-md">
              <h2 className="text-2xl mb-3" style={{ fontWeight: 300 }}>
                Paste a URL to transform
              </h2>
              <p className="text-muted text-[15px]">
                AccessiFix will fetch the page and adapt it to your accessibility profile.
              </p>
              <div className="mt-10 space-y-1">
                <p className="text-[13px] font-medium text-muted mb-3">Try an example</p>
                {[
                  { name: 'Wikipedia — Web accessibility', url: 'https://en.wikipedia.org/wiki/Web_accessibility' },
                  { name: 'Hacker News', url: 'https://news.ycombinator.com' },
                  { name: 'Example.com', url: 'https://example.com' },
                ].map((ex) => (
                  <button
                    key={ex.url}
                    onClick={() => setUrl(ex.url)}
                    className="block w-full text-left px-4 py-3 text-[15px] text-muted hover:text-fg hover:bg-surface rounded-lg transition-colors"
                  >
                    {ex.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center px-6 max-w-sm">
              <h3 className="text-xl mb-2" style={{ fontWeight: 300 }}>Something went wrong</h3>
              <p className="text-[15px] text-muted mt-2">{error}</p>
              <button
                onClick={() => setStatus('idle')}
                className="mt-8 px-6 bg-accent text-white rounded-lg font-medium text-[15px] transition-colors hover:bg-accent-hover"
                style={{ height: '48px' }}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {status === 'done' && result && (
          <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-line">
              <div className="flex items-center gap-1">
                {(['transformed', 'original', 'split', 'reading'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setViewMode(v)}
                    className="px-3 py-1.5 text-[13px] font-medium transition-colors rounded-md"
                    style={{
                      color: viewMode === v ? 'var(--fg)' : 'var(--muted)',
                      backgroundColor: viewMode === v ? 'var(--surface)' : 'transparent',
                    }}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {result.transforms.length > 0 && (
                  <span className="text-[13px] text-muted">
                    {result.transforms.length} transforms applied
                  </span>
                )}
                {result.summary && (
                  <button
                    onClick={() => setShowSummary(!showSummary)}
                    className="text-[13px] font-medium transition-colors"
                    style={{ color: showSummary ? 'var(--fg)' : 'var(--muted)' }}
                  >
                    {showSummary ? 'Hide summary' : 'Show summary'}
                  </button>
                )}
                <button
                  onClick={() => { setStatus('idle'); setResult(null); setUrl(''); }}
                  className="px-4 bg-accent text-white rounded-lg text-[13px] font-medium transition-colors hover:bg-accent-hover"
                  style={{ height: '36px' }}
                >
                  New
                </button>
              </div>
            </div>

            {/* Summary */}
            {showSummary && result.summary && (
              <div className="border-b border-line px-6 py-4">
                <p className="text-[15px] text-muted max-w-2xl leading-relaxed">{result.summary}</p>
              </div>
            )}

            {/* View */}
            <div className="flex-1 overflow-hidden">
              {viewMode === 'reading' ? (
                <div className="h-full overflow-y-auto px-6 py-10">
                  <div style={{ maxWidth: '680px', margin: '0 auto' }}>
                    <article className="text-[15px] leading-[1.8]">
                      {extractReadableText(result.transformedHtml)
                        .split(/\.\s+/)
                        .filter(Boolean)
                        .map((s, i) => (
                          <p key={i} className="mb-4">{s.trim()}{s.endsWith('.') ? '' : '.'}</p>
                        ))}
                    </article>
                  </div>
                </div>
              ) : viewMode === 'split' ? (
                <div className="h-full grid grid-cols-2 divide-x divide-line">
                  <div className="relative h-full">
                    <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-medium text-muted bg-surface border border-line rounded z-10">Original</span>
                    <iframe
                      ref={(el) => { if (el && result) writeIframe(el, result.originalHtml); }}
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin"
                      title="Original"
                    />
                  </div>
                  <div className="relative h-full">
                    <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-medium text-white bg-accent rounded z-10">Transformed</span>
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
