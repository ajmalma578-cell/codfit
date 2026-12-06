import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface UseCodfitAnimationsOptions {
  rootRef: RefObject<HTMLElement | null>;
  activeView: string;
  introFinished: boolean;
  /** Re-run lightweight refresh if filter tabs alter layout height */
  layoutKey?: string;
}

export function useCodfitAnimations({
  rootRef,
  activeView,
  introFinished,
  layoutKey,
}: UseCodfitAnimationsOptions) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // ------------------------------------------------------------------
      // 1. HERO ENTRANCE TIMELINE + LAYERED MOUSE PARALLAX
      // ------------------------------------------------------------------
      const heroEl = root.querySelector<HTMLElement>('#hero-section');
      if (heroEl && activeView === 'home' && introFinished) {
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        const cornerMarks = heroEl.querySelectorAll('[data-hero-frame]');
        const heroVisual = heroEl.querySelector<HTMLElement>('[data-hero-visual]');
        const kicker = heroEl.querySelector('[data-hero-kicker]');
        const heroWords = heroEl.querySelectorAll('[data-split-word="hero"]');
        const leftCaption = heroEl.querySelector('[data-hero-left]');
        const rightCaption = heroEl.querySelector('[data-hero-right]');
        const ctas = heroEl.querySelectorAll('[data-hero-cta]');
        const scrollInd = heroEl.querySelector('[data-hero-scroll]');

        if (heroVisual) {
          tl.fromTo(
            heroVisual,
            { opacity: 0, scale: 1.06, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 1.05, ease: 'power4.out' },
            0
          );
        }
        if (cornerMarks.length) {
          tl.fromTo(
            cornerMarks,
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 0.65, stagger: 0.05 },
            0
          );
        }
        if (kicker) {
          tl.fromTo(
            kicker,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.65 },
            0.12
          );
        }
        if (heroWords.length) {
          tl.fromTo(
            heroWords,
            { yPercent: 112, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.95, stagger: 0.1 },
            0.22
          );
        }
        if (leftCaption) {
          tl.fromTo(
            leftCaption,
            { x: -28, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
            0.52
          );
        }
        if (rightCaption) {
          tl.fromTo(
            rightCaption,
            { x: 28, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
            0.56
          );
        }
        if (ctas.length) {
          tl.fromTo(
            ctas,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out' },
            0.66
          );
        }
        if (scrollInd) {
          tl.fromTo(
            scrollInd,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.6 },
            0.6
          );
          const bar = scrollInd.querySelector('[data-hero-scroll-bar]');
          if (bar) {
            gsap.to(bar, {
              y: 6,
              opacity: 0.35,
              duration: 1.25,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: 0.9,
            });
          }
        }

        // Desktop-only mouse parallax (zero React state re-renders)
        if (window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 1024) {
          const depth1 = heroEl.querySelector<HTMLElement>('[data-hero-depth="1"]');
          const depth2 = heroEl.querySelector<HTMLElement>('[data-hero-depth="2"]');
          const x1 = depth1 ? gsap.quickTo(depth1, 'x', { duration: 0.75, ease: 'power3.out' }) : null;
          const y1 = depth1 ? gsap.quickTo(depth1, 'y', { duration: 0.75, ease: 'power3.out' }) : null;
          const x2 = depth2 ? gsap.quickTo(depth2, 'x', { duration: 0.9, ease: 'power3.out' }) : null;
          const y2 = depth2 ? gsap.quickTo(depth2, 'y', { duration: 0.9, ease: 'power3.out' }) : null;

          const onHeroMove = (e: MouseEvent) => {
            const rect = heroEl.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            x1?.(nx * 14);
            y1?.(Math.max(0, ny * 8));
            x2?.(nx * -10);
            y2?.(ny * -7);
          };

          const onHeroLeave = () => {
            x1?.(0);
            y1?.(0);
            x2?.(0);
            y2?.(0);
          };

          heroEl.addEventListener('mousemove', onHeroMove, { passive: true });
          heroEl.addEventListener('mouseleave', onHeroLeave);
        }
      }

      // ------------------------------------------------------------------
      // 2. SPLIT HEADINGS REVEAL ON SCROLL
      // ------------------------------------------------------------------
      const splitGroups = root.querySelectorAll<HTMLElement>('[data-split-group="scroll"]');
      splitGroups.forEach((group) => {
        const words = group.querySelectorAll<HTMLElement>('[data-split-word="scroll"]');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.055,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // ------------------------------------------------------------------
      // 3. SUBTITLES & LINE-BY-LINE PARAGRAPHS
      // ------------------------------------------------------------------
      root.querySelectorAll<HTMLElement>('[data-gsap-subtitle]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      root.querySelectorAll<HTMLElement>('[data-gsap-paragraph]').forEach((el) => {
        const lines = el.querySelectorAll<HTMLElement>('[data-gsap-line]');
        const targets = lines.length ? lines : [el];
        gsap.fromTo(
          targets,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // ------------------------------------------------------------------
      // 4. DIRECTIONAL & SCALE REVEALS
      // ------------------------------------------------------------------
      root.querySelectorAll<HTMLElement>('[data-gsap-fade-up]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      });

      root.querySelectorAll<HTMLElement>('[data-gsap-fade-left]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, x: -34 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          }
        );
      });

      root.querySelectorAll<HTMLElement>('[data-gsap-fade-right]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, x: 34 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          }
        );
      });

      root.querySelectorAll<HTMLElement>('[data-gsap-scale]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.94 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      });

      // ------------------------------------------------------------------
      // 5. CLIP-PATH IMAGE MASK REVEALS + COLLECTION BANNER PARALLAX
      // ------------------------------------------------------------------
      root.querySelectorAll<HTMLElement>('[data-gsap-mask]').forEach((container) => {
        const innerImg = container.querySelector<HTMLElement>('[data-gsap-mask-img]');
        gsap.fromTo(
          container,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.0,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: container,
              start: 'top 86%',
              once: true,
            },
          }
        );
        if (innerImg) {
          gsap.fromTo(
            innerImg,
            { scale: 1.09 },
            {
              scale: 1,
              duration: 1.15,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: container,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      });

      root.querySelectorAll<HTMLElement>('[data-gsap-parallax]').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -5, scale: 1.04 },
          {
            yPercent: 5,
            scale: 1.09,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      });

      // ------------------------------------------------------------------
      // 6. PRODUCT GRIDS STAGGERED ENTRANCE
      // ------------------------------------------------------------------
      root.querySelectorAll<HTMLElement>('[data-gsap-grid]').forEach((grid) => {
        const cards = grid.querySelectorAll<HTMLElement>('[data-gsap-card]');
        if (!cards.length) return;
        gsap.fromTo(
          cards,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // ------------------------------------------------------------------
      // 7. FOOTER COLUMNS & EDGE-TO-EDGE WORDMARK REVEAL
      // ------------------------------------------------------------------
      const footerEl = root.querySelector<HTMLElement>('footer');
      if (footerEl) {
        const cols = footerEl.querySelectorAll<HTMLElement>('[data-footer-col]');
        if (cols.length) {
          gsap.fromTo(
            cols,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: cols[0],
                start: 'top 92%',
                once: true,
              },
            }
          );
        }

        const wordmark = footerEl.querySelector<HTMLElement>('[data-footer-wordmark]');
        if (wordmark) {
          gsap.fromTo(
            wordmark,
            { yPercent: 100, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.95,
              ease: 'power4.out',
              scrollTrigger: {
                trigger: wordmark,
                start: 'top 96%',
                once: true,
              },
            }
          );
        }
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [rootRef, activeView, introFinished]);

  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 140);
    return () => clearTimeout(timer);
  }, [layoutKey, activeView]);
}
