import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import gsap from 'gsap';

/**
 * Top viewport scroll-linked campaign progress hairline
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[65] pointer-events-none bg-transparent"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full w-full bg-white origin-left mix-blend-difference"
      />
    </div>
  );
};

/**
 * Subtle black-and-white editorial wipe curtain on route/view navigation
 */
export const PageTransitionOverlay: React.FC<{ isTransitioning: boolean; viewLabel?: string }> = ({
  isTransitioning,
  viewLabel = 'CODFIT',
}) => {
  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="codfit-route-curtain"
          initial={{ scaleY: 0, opacity: 0.96 }}
          animate={{ scaleY: 1, opacity: 1 }}
          exit={{ scaleY: 0, opacity: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'bottom center' }}
          className="fixed inset-0 z-[60] pointer-events-none bg-[#0B0B0B] text-white flex items-center justify-center border-t border-white/20"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="font-mono-tabular text-[10px] tracking-[0.34em] uppercase text-[#BDBDBD]">
              THE TRANSIT SERIES · @CODFIT._
            </span>
            <span className="font-display-cutline text-2xl sm:text-3xl tracking-[0.18em] uppercase text-white">
              {viewLabel}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Splits heading text into clipped word containers for bottom-to-top GSAP reveal
 */
interface SplitWordsProps {
  text: string;
  className?: string;
  wordClassName?: string;
  mode?: 'hero' | 'scroll';
}

export const SplitWords: React.FC<SplitWordsProps> = ({
  text,
  className = '',
  wordClassName = '',
  mode = 'scroll',
}) => {
  const words = text.trim().split(/\s+/);
  return (
    <span className={className} data-split-group={mode}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom"
          style={{ marginRight: idx === words.length - 1 ? 0 : '0.26em' }}
        >
          <span
            data-split-word={mode}
            className={`inline-block will-change-transform ${wordClassName}`}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
};

/**
 * Desktop-only magnetic button wrapper with smooth GSAP quickTo pull
 */
interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  strength = 0.26,
  className = '',
  children,
  onClick,
  type = 'button',
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion || window.innerWidth < 1024) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      xTo(dx);
      yTo(dy);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [strength]);

  return (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      className={`group/mag will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
