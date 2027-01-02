import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CONTACT_INFO, Language, LocalizedContent, MEDIA_ASSETS } from '../data/content';
import { SiteSectionVisibility } from '../lib/siteConfig';

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'pt', label: 'PT' },
];

interface HeaderProps {
  content: LocalizedContent;
  activeSection: string;
  onBookClick: () => void;
  onMobileMenuChange?: (open: boolean) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  sections?: SiteSectionVisibility;
}

export function Header({
  content,
  activeSection,
  onBookClick,
  onMobileMenuChange,
  darkMode,
  onToggleDarkMode,
  language,
  onLanguageChange,
  sections,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onMobileMenuChange]);

  useEffect(() => {
    if (!mobileOpen) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    if (mq.matches) setMobileOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mobileOpen]);

  const navLinks = [
    { id: 'services', label: content.nav.services, href: '#services', visible: sections?.services !== false },
    { id: 'events', label: 'Events', href: '#events', visible: sections?.events !== false },
    { id: 'store', label: 'Store', href: '#store', visible: sections?.store !== false },
    { id: 'series', label: 'SoundGuyTLE', href: '#series', visible: sections?.series !== false },
    { id: 'about', label: content.nav.about, href: '#about', visible: sections?.about !== false },
    { id: 'contact', label: content.nav.contact, href: '#contact', visible: sections?.contact !== false },
  ].filter((link) => link.visible);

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

        {/* Zone 3: Theme toggle, language, primary CTA & mobile trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <label className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-mono text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/80 transition-colors cursor-pointer">
            <Globe className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400 shrink-0" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="bg-transparent font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
            >
              {LANGUAGE_OPTIONS.map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                  className="bg-white dark:bg-[#151519] text-neutral-900 dark:text-neutral-100"
                >
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center h-9 w-9 rounded-md border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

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
            className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile drawer */}
      {mobileOpen && (
        <div
          data-lenis-prevent
          className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-[#F7F7F5] dark:bg-[#0C0C0E] px-5 py-4 drawer-down-in max-h-[calc(100svh-4rem)] overflow-y-auto"
        >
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
            <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3 px-2 text-xs">
              <div className="inline-flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
                {LANGUAGE_OPTIONS.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onLanguageChange(item.code)}
                    className={`font-mono px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                      language === item.code
                        ? 'text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
