"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

// Ring geometry lives in the viewBox; the wrapper only controls rendered size, so
// the number + band overlay can be centered on the *ring* rather than on the card.
const VIEWBOX = 168;
const RING_R = 62;
const RING_STROKE = 9;
const CIRC = 2 * Math.PI * RING_R;

export function HeroScore() {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const unsub = rounded.on("change", (v) => setShown(v));
    const controls = animate(mv, 118, { duration: 1.6, ease: [0.2, 0.7, 0.3, 1], delay: 0.25 });
    return () => { unsub(); controls.stop(); };
  }, [mv, rounded]);

  const pct = Math.min(1, shown / 130);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.2, 0.7, 0.3, 1] }}
      className="card relative flex flex-col items-center justify-center p-6"
    >
      <div className="relative h-[152px] w-[152px] shrink-0 sm:h-[168px] sm:w-[168px]">
        <svg viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} className="block h-full w-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="heroRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
          <circle cx={VIEWBOX / 2} cy={VIEWBOX / 2} r={RING_R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={RING_STROKE} />
          <circle cx={VIEWBOX / 2} cy={VIEWBOX / 2} r={RING_R} fill="none" stroke="url(#heroRing)" strokeWidth={RING_STROKE}
            strokeLinecap="round" strokeDasharray={`${CIRC * pct} ${CIRC}`} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="mono text-[40px] font-semibold leading-none tracking-tightest text-white sm:text-[44px]">{shown}</span>
          <span className="mt-1.5 text-[10px] uppercase leading-none tracking-[0.18em] text-mute">Sharp</span>
        </div>
      </div>
      <p className="mt-5 text-center text-[12px] leading-relaxed text-mute">
        Live example<br />92nd percentile
      </p>
    </motion.div>
  );
}
