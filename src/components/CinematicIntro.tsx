import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CODFIT_BRAND } from '../data/catalog.ts';

interface CinematicIntroProps {
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);
  const brandLetters = 'CODFIT'.split('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onComplete, 600);
    }, 2400);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onComplete, 300);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 bg-[#050505] flex flex-col items-center justify-center px-6 select-none"
        >
          {/* Official CODFIT Emblem Reveal */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border border-white/25 mb-6 shadow-2xl"
          >
            <img
              src={CODFIT_BRAND.logoPath}
              alt="CODFIT Official Logo"
              className="w-full h-full object-cover"
            />
          </motion.div>

          <div className="text-[11px] tracking-[0.42em] uppercase text-[#BDBDBD] mb-4">
            OFFICIAL DIGITAL FLAGSHIP · {CODFIT_BRAND.handle}
          </div>

          {/* Letter-by-letter animation with silver light sweep */}
          <div className="flex items-center justify-center flex-wrap overflow-hidden py-2">
            {brandLetters.map((letter, index) => (
              <motion.span
                key={index}
                initial={{ y: 48, opacity: 0, scale: 0.96 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-serif-luxury text-5xl sm:text-7xl md:text-8xl tracking-[0.28em] silver-light-sweep font-bold"
              >
                {letter}
              </motion.span>
            ))}
          </div>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.4, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-48 h-[1px] bg-gradient-to-r from-transparent via-white/60 to-transparent mt-5 origin-center"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="text-xs tracking-[0.32em] uppercase text-[#BDBDBD] mt-4 text-center"
          >
            CONTEMPORARY MENSWEAR · EYEWEAR · LUXURY ACCESSORIES
          </motion.p>

          <button
            type="button"
            onClick={handleSkip}
            className="mt-10 px-5 py-2 border border-white/20 text-[11px] tracking-[0.28em] uppercase text-[#BDBDBD] hover:text-white hover:border-white transition-colors"
          >
            Enter CODFIT Flagship
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
