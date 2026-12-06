import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const SESSION_INTRO_KEY = 'codfit_cinematic_entry_v1';

interface CinematicIntroProps {
  onComplete: () => void;
}

export function hasPlayedCinematicIntro(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SESSION_INTRO_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markCinematicIntroPlayed(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_INTRO_KEY, 'true');
  } catch {
    // ignore storage errors
  }
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const centerContentRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const brandLetters = ['C', 'O', 'D', 'F', 'I', 'T'];

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Respect reduced motion or already-played session state immediately
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || hasPlayedCinematicIntro()) {
      markCinematicIntroPlayed();
      onCompleteRef.current();
      return;
    }

    // Lock scroll briefly while the black curtains are closed (~1.4s)
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const letters = root.querySelectorAll<HTMLElement>('[data-intro-letter]');
      const line = lineRef.current;
      const subtitle = subtitleRef.current;
      const centerContent = centerContentRef.current;
      const leftCurtain = leftCurtainRef.current;
      const rightCurtain = rightCurtainRef.current;

      // Locate underlying Hero elements so Steps 5-8 choreograph seamlessly as curtains open
      const heroSection = document.getElementById('hero-section');
      const heroVisual = heroSection?.querySelector<HTMLElement>('[data-hero-visual]');
      const heroMasthead = heroSection?.querySelector<HTMLElement>('[data-hero-masthead]');
      const heroSubIndex = heroSection?.querySelector<HTMLElement>('[data-hero-subindex]');
      const heroHotspots = heroSection?.querySelectorAll<HTMLElement>('[data-hero-hotspot]');
      const heroScrollInd = heroSection?.querySelector<HTMLElement>('[data-hero-scroll]');

      // Pre-set hero elements for the curtain-split reveal without causing layout shift
      if (heroVisual) {
        gsap.set(heroVisual, {
          clipPath: 'inset(100% 0% 0% 0%)',
          scale: 1.07,
          y: 22,
          opacity: 1,
        });
      }
      if (heroMasthead) {
        gsap.set(heroMasthead, { opacity: 0, y: 16 });
      }
      if (heroSubIndex) {
        gsap.set(heroSubIndex, { opacity: 0, y: 12 });
      }
      if (heroHotspots && heroHotspots.length) {
        gsap.set(heroHotspots, { opacity: 0, y: 14 });
      }
      if (heroScrollInd) {
        gsap.set(heroScrollInd, { opacity: 0, y: 10 });
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power4.out' },
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          markCinematicIntroPlayed();
          onCompleteRef.current();
        },
      });

      // 1 & 2. Reveal CODFIT logo in the centre letter-by-letter on solid black background
      tl.fromTo(
        letters,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.055,
          ease: 'power4.out',
        },
        0.12
      );

      // 3. Animate a thin horizontal line beneath the logo
      if (line) {
        tl.fromTo(
          line,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.65,
            ease: 'expo.out',
          },
          0.46
        );
      }

      if (subtitle) {
        tl.fromTo(
          subtitle,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'power3.out',
          },
          0.62
        );
      }

      // Fade out center logo & hairline just as the two black curtain panels split outward
      if (centerContent) {
        tl.to(
          centerContent,
          {
            opacity: 0,
            scale: 0.98,
            duration: 0.36,
            ease: 'power2.inOut',
          },
          1.12
        );
      }

      // 4 & 5. Slide two black curtain panels outward from the centre to reveal Hero section underneath
      if (leftCurtain && rightCurtain) {
        tl.to(
          leftCurtain,
          {
            xPercent: -101,
            duration: 1.05,
            ease: 'expo.inOut',
            onStart: () => {
              // Unlock scrolling as soon as curtains begin parting
              document.body.style.overflow = prevOverflow;
            },
          },
          1.22
        );
        tl.to(
          rightCurtain,
          {
            xPercent: 101,
            duration: 1.05,
            ease: 'expo.inOut',
          },
          1.22
        );
      }

      // 6 & 7. Animate the male model & oversized CODFIT hero visual using a vertical clip-path reveal and subtle scale transition
      if (heroVisual) {
        tl.to(
          heroVisual,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            y: 0,
            duration: 1.15,
            ease: 'power4.out',
            clearProps: 'clipPath',
          },
          1.34
        );
      }

      // 8. Reveal masthead, subtitle, description and CTA hotspots sequentially
      if (heroMasthead) {
        tl.to(
          heroMasthead,
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
          },
          1.62
        );
      }

      if (heroSubIndex) {
        tl.to(
          heroSubIndex,
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
          },
          1.74
        );
      }

      if (heroHotspots && heroHotspots.length) {
        tl.to(
          heroHotspots,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power3.out',
          },
          1.82
        );
      }

      if (heroScrollInd) {
        tl.to(
          heroScrollInd,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
          },
          1.92
        );
      }
    }, root);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden select-none"
    >
      {/* Left Black Curtain Panel */}
      <div
        ref={leftCurtainRef}
        className="absolute inset-y-0 left-0 w-[50.5%] bg-[#050505] will-change-transform"
      />

      {/* Right Black Curtain Panel */}
      <div
        ref={rightCurtainRef}
        className="absolute inset-y-0 right-0 w-[50.5%] bg-[#050505] will-change-transform"
      />

      {/* Center Monochrome CODFIT Letter-by-Letter Reveal + Thin Horizontal Hairline */}
      <div
        ref={centerContentRef}
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 text-white"
      >
        {/* Letter-by-Letter Overflow-Hidden Mask Container */}
        <div className="flex items-center justify-center overflow-hidden py-2">
          {brandLetters.map((letter, idx) => (
            <span
              key={idx}
              data-intro-letter
              className="inline-block font-display-cutline text-5xl sm:text-7xl md:text-8xl tracking-[0.22em] text-white uppercase leading-none will-change-transform"
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Thin Horizontal Line Beneath Logo */}
        <div
          ref={lineRef}
          className="w-36 sm:w-52 h-[1px] bg-white mt-4 origin-center will-change-transform"
        />

        {/* Subtle Editorial Monochrome Caption */}
        <div
          ref={subtitleRef}
          className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.34em] uppercase text-white/75 mt-4 text-center will-change-transform"
        >
          CONTEMPORARY MENSWEAR · FW / 2026
        </div>
      </div>
    </div>
  );
};
