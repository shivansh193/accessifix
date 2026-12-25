'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from '@/components/Navbar';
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
      if (!fetchRes.ok) {
        const data = await fetchRes.json().catch(() => null);
        throw new Error(data?.error || `Couldn't reach this URL (${fetchRes.status})`);
      }
      const { html: originalHtml, images, textBlocks } = await fetchRes.json();

      const transformRes = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: originalHtml, profile, images: images || [], textBlocks: textBlocks || [] }),
      });
      if (!transformRes.ok) {
        const data = await transformRes.json().catch(() => null);
        throw new Error(data?.error || 'AI transform service unavailable');
      }
      const aiResults = await transformRes.json();

      const applyRes = await fetch('/api/apply-transforms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: originalHtml, profile, aiResults }),
      });
      if (!applyRes.ok) throw new Error('Failed to apply transforms');
      const { html: transformedHtml, transformsApplied } = await applyRes.json();

      setResult({ transformedHtml, originalHtml, transforms: transformsApplied || [], summary: aiResults.summary || '' });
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
      <Navbar />
      <div className="flex items-center justify-end gap-4 px-6 py-2 border-b border-line">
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
      </div>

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
          <label htmlFor="url-input" className="sr-only">Website URL to transform</label>
          <input
            id="url-input"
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
        {url.trim() && status === 'idle' && (
          <p className="text-center mt-2 text-[12px] text-muted opacity-50">Press Enter ↵</p>
        )}
      </div>

      {/* Content */}
      <div className={`flex-1 overflow-hidden ${colorFilter}`}>
        {status === 'loading' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center px-6 max-w-md">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full border-2 border-line flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" className="animate-spin" style={{ animation: 'spin 2s linear infinite' }}>
                  <path d="M12 2a10 10 0 010 20" />
                </svg>
              </div>
              <h2 className="text-xl mb-2" style={{ fontWeight: 300 }}>
                Transforming page
              </h2>
              <p className="text-muted text-[14px] mb-8">
                AI is analyzing and adapting the content to your accessibility profile
              </p>
              <div className="max-w-sm mx-auto space-y-3">
                {[100, 85, 92, 70, 88, 60].map((w, i) => (
                  <div key={i} className="rounded" style={{
                    width: `${w}%`, height: '10px',
                    background: 'var(--surface)',
                    animation: `pulse 1.5s ease-in-out ${i * 0.12}s infinite`,
                  }} />
                ))}
              </div>
              <style>{`@keyframes pulse { 0%,100% { opacity: 0.3; } 50% { opacity: 0.8; } } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          </div>
        )}

        {status === 'idle' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center px-6 max-w-md">
              <h2 className="text-2xl mb-3" style={{ fontWeight: 300 }}>
                Paste a URL to transform
              </h2>
              <p className="text-muted text-[15px]">
                AccessiFix will fetch the page and adapt it to your accessibility profile.
              </p>
              <div className="mt-10 space-y-2">
                <p className="text-[13px] font-medium text-muted mb-3">Try an example</p>
                {[
                  { name: 'Wikipedia — Web accessibility', url: 'https://en.wikipedia.org/wiki/Web_accessibility' },
                  { name: 'Hacker News', url: 'https://news.ycombinator.com' },
                  { name: 'Example.com', url: 'https://example.com' },
                ].map((ex) => (
                  <button
                    key={ex.url}
                    onClick={() => setUrl(ex.url)}
                    className="flex items-center gap-3 p-4 rounded-xl border border-line hover:border-accent/50 hover:bg-accent/5 transition-all text-left w-full"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                      <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                    </svg>
                    <div>
                      <span className="font-medium text-[15px] text-fg">{ex.name}</span>
                      <span className="text-[13px] text-muted block">{ex.url}</span>
                    </div>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="ml-auto shrink-0">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center px-6 max-w-md">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <h3 className="text-xl mb-2" style={{ fontWeight: 300 }}>Couldn&apos;t transform this page</h3>
              <p className="text-[15px] text-muted mt-2">
                {error || 'We couldn\'t reach this URL or our AI service is temporarily unavailable. Try a different URL or try again in a moment.'}
              </p>
              <div className="mt-8 flex gap-3 justify-center">
                <button
                  onClick={handleTransform}
                  className="px-6 bg-accent text-white rounded-lg font-medium text-[15px] transition-colors hover:bg-accent-hover"
                  style={{ height: '48px' }}
                >
                  Try again
                </button>
                <button
                  onClick={() => { setStatus('idle'); setUrl(''); }}
                  className="px-6 border border-line text-fg rounded-lg font-medium text-[15px] transition-colors hover:bg-surface"
                  style={{ height: '48px' }}
                >
                  Try different URL
                </button>
              </div>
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
