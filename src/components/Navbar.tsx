'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: '/', label: 'Home' },
    { href: '/transform', label: 'Transform' },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-line" style={{ background: 'color-mix(in srgb, var(--bg) 80%, transparent)', backdropFilter: 'blur(16px) saturate(1.2)', WebkitBackdropFilter: 'blur(16px) saturate(1.2)' }}>
      <div style={{ maxWidth: '960px' }} className="mx-auto px-6 sm:px-10 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-70 transition-opacity no-underline">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="var(--accent)" strokeWidth="1.5"/>
            <circle cx="12" cy="12" r="3" fill="var(--accent)" opacity="0.3"/>
            <circle cx="12" cy="12" r="1.5" fill="var(--accent)"/>
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="var(--accent)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
          </svg>
          <span className="font-display text-lg" style={{ fontWeight: 400 }}>AccessiFix</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden sm:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-[13px] font-medium transition-colors"
              style={{ color: pathname === l.href ? 'var(--fg)' : 'var(--muted)' }}
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </div>

        {/* Mobile hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-muted hover:text-fg transition-colors p-2"
            aria-label="Menu"
            style={{ minWidth: '44px', minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {menuOpen ? (
                <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>
              ) : (
                <><line x1="4" y1="8" x2="20" y2="8" /><line x1="4" y1="16" x2="20" y2="16" /></>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-line px-6 py-4 bg-bg space-y-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="block text-[15px] font-medium py-2 transition-colors"
              style={{ color: pathname === l.href ? 'var(--fg)' : 'var(--muted)', minHeight: '44px', display: 'flex', alignItems: 'center' }}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
