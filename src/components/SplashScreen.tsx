import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BRAND_ASSETS } from '../data/seedData';
import { PrimumLogoMark, PrimumWordmark } from './BrandMark';

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(12);
  const [bullBearError, setBullBearError] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const duration = 2000;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onComplete, 220);
      }
    }, 45);
    return () => window.clearInterval(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen w-full primum-splash-glow flex flex-col items-center justify-between px-6 py-10 relative overflow-hidden"
    >
      {/* Top ambient crown-P glow */}
      <div className="pointer-events-none absolute top-[-10%] left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-purple-700/20 blur-[120px]" />

      <div className="h-6" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full">
        <motion.div
          initial={{ scale: 0.78, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <PrimumLogoMark size={160} className="drop-shadow-[0_0_40px_rgba(168,85,247,0.45)]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.55 }}
          className="mt-4"
        >
          <PrimumWordmark stacked size="xl" />
          <p className="mt-3 text-sm sm:text-base font-medium tracking-wide text-zinc-200 flex items-center justify-center gap-2">
            <span>Trade</span>
            <span className="text-purple-400">•</span>
            <span>Learn</span>
            <span className="text-purple-400">•</span>
            <span>Grow</span>
          </p>
        </motion.div>
      </div>

      {/* Bottom Bull vs Bear art + Loading Bar */}
      <div className="relative z-10 w-full max-w-lg flex flex-col items-center mt-4">
        {!bullBearError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.95, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7 }}
            className="w-full max-w-md mb-4 overflow-hidden rounded-2xl"
          >
            <img
              src={BRAND_ASSETS.bullBear}
              alt="Bull and Bear neon artwork"
              referrerPolicy="no-referrer"
              onError={() => setBullBearError(true)}
              className="w-full h-36 sm:h-44 object-cover mix-blend-lighten"
            />
          </motion.div>
        )}

        <div className="w-full max-w-xs">
          <div className="h-2.5 w-full rounded-full bg-[#1a132c] border border-purple-500/30 overflow-hidden p-[2px]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-purple-700 via-purple-500 to-fuchsia-400 shadow-[0_0_16px_rgba(168,85,247,0.85)]"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.08 }}
            />
          </div>
          <p className="mt-2.5 text-center text-xs text-zinc-400 tracking-wide">
            Loading simulated markets… {progress}%
          </p>
        </div>
      </div>
    </motion.div>
  );
}
