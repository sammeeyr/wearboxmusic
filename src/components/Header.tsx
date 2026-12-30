import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CONTACT_INFO, LocalizedContent, MEDIA_ASSETS } from '../data/content';

interface HeaderProps {
  content: LocalizedContent;
  activeSection: string;
  onBookClick: () => void;
}

export function Header({ content, activeSection, onBookClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { id: 'services', label: content.nav.services, href: '#services' },
    { id: 'events', label: 'Events', href: '#events' },
    { id: 'store', label: 'Store', href: '#store' },
    { id: 'series', label: 'SoundGuyTLE', href: '#series' },
    { id: 'about', label: content.nav.about, href: '#about' },
    { id: 'contact', label: content.nav.contact, href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 backdrop-blur-sm transition-colors duration-200 ${
        scrolled
          ? 'bg-[#F7F7F5]/92 dark:bg-[#0C0C0E]/92 border-b border-neutral-200 dark:border-neutral-800/90'
          : 'bg-[#F7F7F5]/78 dark:bg-[#0C0C0E]/72 border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official MusicBox Productions logo */}
        <a
          href="#home"
          aria-label={CONTACT_INFO.company}
          className="inline-flex items-center shrink-0 rounded-sm bg-white px-2 py-1 border border-neutral-200 dark:border-neutral-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <img
            src={MEDIA_ASSETS.logo}
            alt={CONTACT_INFO.company}
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain"
          />
        </a>

        {/* Zone 2: concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm ${
                  isActive
                    ? 'text-neutral-950 dark:text-white'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-amber-500 transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-500 hover:bg-amber-400 active:scale-[0.98] rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0C0C0E]"
          >
            {content.nav.bookCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-md text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-[#F7F7F5] dark:bg-[#0C0C0E] px-5 py-4 drawer-down-in">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`py-2.5 px-2 text-sm font-medium rounded-md transition-colors ${
                  activeSection === link.id
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                    : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="mt-2 w-full py-2.5 px-4 text-sm font-semibold text-neutral-950 bg-amber-500 hover:bg-amber-400 rounded-md transition-colors cursor-pointer"
            >
              {content.nav.bookCta}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
