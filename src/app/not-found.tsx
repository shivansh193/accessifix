import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-surface text-fg">
      <div className="w-12 h-12 mb-6 flex items-center justify-center rounded-full border border-line">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-muted">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
          <path d="M15.5 15.5L20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M9 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-xs tracking-[0.15em] uppercase text-muted mb-4">
        404
      </p>
      <h1 className="text-2xl font-display mb-3">
        Page not found
      </h1>
      <p className="text-sm text-muted mb-8 max-w-xs text-center leading-relaxed">
        We couldn&apos;t find that page. It may have been moved or removed.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg bg-accent text-white hover:opacity-90 transition-opacity"
      >
        Back to AccessiFix
      </Link>
    </main>
  );
}
