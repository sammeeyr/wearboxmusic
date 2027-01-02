import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface SplitTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  splitType?: 'words' | 'chars';
  delay?: number;
  duration?: number;
  stagger?: number;
  yOffset?: number;
  trigger?: 'mount' | 'scroll';
}

/**
 * React Bits-inspired SplitText component powered by GSAP.
 * Keeps full accessible text via aria-label, honors prefers-reduced-motion,
 * and avoids layout shift on mobile screens.
 */
export function SplitText({
  text,
  className = '',
  style,
  as: Tag = 'h1',
  splitType = 'words',
  delay = 0.05,
  duration = 0.72,
  stagger = 0.045,
  yOffset = 105,
  trigger = 'mount',
}: SplitTextProps) {
  const rootRef = useRef<HTMLElement | null>(null);

  const tokens = useMemo(() => {
    if (splitType === 'chars') {
      return text.split(' ').map((word, wIdx, arr) => ({
        word,
        isLast: wIdx === arr.length - 1,
        chars: Array.from(word),
      }));
    }
    return text.split(/\s+/).filter(Boolean).map((word, wIdx, arr) => ({
      word,
      isLast: wIdx === arr.length - 1,
      chars: [] as string[],
    }));
  }, [text, splitType]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const targets = el.querySelectorAll<HTMLElement>('[data-split-unit]');
      if (!targets.length) return;

      gsap.set(targets, { yPercent: yOffset, opacity: 0 });

      const animVars: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration,
        delay,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      };

      if (trigger === 'scroll') {
        animVars.scrollTrigger = {
          trigger: el,
          start: 'top 88%',
          once: true,
        };
      }

      gsap.to(targets, animVars);
    });

    return () => {
      mm.revert();
    };
  }, [text, splitType, delay, duration, stagger, yOffset, trigger]);

  return (
    <Tag
      ref={rootRef as React.RefObject<never>}
      className={className}
      style={style}
      aria-label={text}
    >
      {tokens.map((token, wIdx) =>
        splitType === 'chars' ? (
          <span
            key={`${token.word}-${wIdx}`}
            aria-hidden="true"
            className="inline-block whitespace-nowrap"
          >
            {token.chars.map((char, cIdx) => (
              <span
                key={`${char}-${cIdx}`}
                className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
              >
                <span data-split-unit className="inline-block will-change-transform">
                  {char}
                </span>
              </span>
            ))}
            {!token.isLast && '\u00A0'}
          </span>
        ) : (
          <span
            key={`${token.word}-${wIdx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <span data-split-unit className="inline-block will-change-transform">
              {token.word}
              {!token.isLast ? '\u00A0' : ''}
            </span>
          </span>
        ),
      )}
    </Tag>
  );
}
