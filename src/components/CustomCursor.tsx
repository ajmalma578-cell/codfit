import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopViewport = window.innerWidth >= 1024;

    if (!finePointer || reducedMotion || !isDesktopViewport) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    const ring = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!ring || !dot || !label) return;

    // Set initial centered positioning
    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, x: -120, y: -120 });

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.34, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.34, ease: 'power3.out' });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power2.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power2.out' });

    let currentMode: 'default' | 'button' | 'product' = 'default';

    const setCursorMode = (mode: 'default' | 'button' | 'product') => {
      if (mode === currentMode) return;
      currentMode = mode;

      if (mode === 'product') {
        gsap.to(ring, {
          width: 66,
          height: 66,
          backgroundColor: 'rgba(11, 11, 11, 0.92)',
          borderColor: 'rgba(255, 255, 255, 0.9)',
          duration: 0.28,
          ease: 'power3.out',
        });
        gsap.to(dot, { scale: 0, opacity: 0, duration: 0.18 });
        gsap.to(label, { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out' });
      } else if (mode === 'button') {
        gsap.to(ring, {
          width: 44,
          height: 44,
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          borderColor: 'rgba(255, 255, 255, 0.95)',
          duration: 0.24,
          ease: 'power3.out',
        });
        gsap.to(dot, { scale: 1.35, opacity: 1, duration: 0.2 });
        gsap.to(label, { opacity: 0, scale: 0.8, duration: 0.15 });
      } else {
        gsap.to(ring, {
          width: 28,
          height: 28,
          backgroundColor: 'transparent',
          borderColor: 'rgba(255, 255, 255, 0.75)',
          duration: 0.24,
          ease: 'power3.out',
        });
        gsap.to(dot, { scale: 1, opacity: 1, duration: 0.2 });
        gsap.to(label, { opacity: 0, scale: 0.8, duration: 0.15 });
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('button, a, input, select, textarea, [role="button"]')) {
        setCursorMode('button');
      } else if (target.closest('[data-cursor="product"], .cursor-product-media')) {
        setCursorMode('product');
      } else {
        setCursorMode('default');
      }
    };

    const onMouseLeave = () => {
      gsap.to([ring, dot], { opacity: 0, duration: 0.2 });
    };

    const onMouseEnter = () => {
      gsap.to(ring, { opacity: 1, duration: 0.2 });
      if (currentMode !== 'product') {
        gsap.to(dot, { opacity: 1, duration: 0.2 });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-7 h-7 rounded-full border border-white/75 pointer-events-none z-[70] mix-blend-difference flex items-center justify-center will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-mono-tabular text-[9px] font-bold tracking-[0.18em] uppercase text-white opacity-0 select-none"
        >
          VIEW
        </span>
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-white pointer-events-none z-[70] mix-blend-difference will-change-transform"
      />
    </>
  );
};
