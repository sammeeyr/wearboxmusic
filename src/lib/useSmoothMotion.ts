import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface UseSmoothMotionOptions {
  enabled: boolean;
  paused: boolean;
}

/**
 * Coordinates Lenis smooth scrolling, GSAP ScrollTrigger gentle section reveals,
 * hero stat arrival, anchor link glides, automatic pause on open menus/modals,
 * and prefers-reduced-motion safety.
 */
export function useSmoothMotion({ enabled, paused }: UseSmoothMotionOptions): void {
  const lenisRef = useRef<Lenis | null>(null);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  // 1. Lenis smooth scroll synced to GSAP ticker + body overflow observer
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.28,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.15,
    });
    lenisRef.current = lenis;

    const syncPauseState = () => {
      const bodyLocked = document.body.style.overflow === 'hidden';
      if (pausedRef.current || bodyLocked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    syncPauseState();

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Pause Lenis automatically whenever any modal/lightbox/reel player locks body scroll
    const bodyObserver = new MutationObserver(() => {
      syncPauseState();
    });
    bodyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['style'],
    });

    // Smooth anchor navigation integrated with Lenis
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const targetEl = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!targetEl) return;
      const href = targetEl.getAttribute('href');
      if (!href || href === '#' || href === '#admin') return;

      const destination = document.querySelector<HTMLElement>(href);
      if (!destination) return;

      e.preventDefault();
      const performScroll = () => {
        if (lenisRef.current) {
          lenisRef.current.start();
          lenisRef.current.scrollTo(destination, {
            offset: href === '#home' ? 0 : -64,
            duration: 1.25,
          });
        } else {
          destination.scrollIntoView({ behavior: 'smooth' });
        }
      };

      // When closing a mobile drawer on click, wait briefly for body overflow unlock
      if (document.body.style.overflow === 'hidden' || pausedRef.current) {
        window.requestAnimationFrame(() => window.requestAnimationFrame(performScroll));
      } else {
        performScroll();
      }

      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', href);
      }
    };
    document.addEventListener('click', onDocumentClick);

    return () => {
      document.removeEventListener('click', onDocumentClick);
      bodyObserver.disconnect();
      gsap.ticker.remove(tick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  // 2. React immediately when React modal/menu pause prop changes
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const bodyLocked = document.body.style.overflow === 'hidden';
    if (paused || bodyLocked) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);

  // 3. GSAP ScrollTrigger — one unmistakable gentle reveal per below-the-fold section + hero stats
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const statItems = gsap.utils.toArray<HTMLElement>('[data-hero-stat]');
      if (statItems.length > 0) {
        gsap.fromTo(
          statItems,
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.08,
            delay: 0.42,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
        );
      }

      const sections = gsap.utils.toArray<HTMLElement>('main > section:not(#home)');
      sections.forEach((section) => {
        gsap.fromTo(
          section,
          { autoAlpha: 0, y: 42, scale: 0.986 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.92,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      const refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 450);

      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener('load', onLoad, { once: true });

      return () => {
        window.clearTimeout(refreshTimer);
        window.removeEventListener('load', onLoad);
      };
    });

    return () => {
      mm.revert();
    };
  }, [enabled]);
}
