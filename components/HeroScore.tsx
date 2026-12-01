"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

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
  const r = 62, c = 2 * Math.PI * r;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.2, 0.7, 0.3, 1] }}
      className="card relative flex flex-col items-center p-6"
    >
      <svg width="168" height="168" viewBox="0 0 168 168" className="-rotate-90">
        <defs>
          <linearGradient id="heroRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <circle cx="84" cy="84" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="9" />
        <circle cx="84" cy="84" r={r} fill="none" stroke="url(#heroRing)" strokeWidth="9"
          strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} />
      </svg>
      <div className="absolute top-[46px] flex flex-col items-center">
        <span className="mono text-[44px] font-semibold leading-none tracking-tightest text-white">{shown}</span>
        <span className="mt-1 text-[10px] uppercase tracking-[0.18em] text-mute">Sharp</span>
      </div>
      <p className="mt-4 text-center text-[12px] leading-relaxed text-mute">
        Live example<br />92nd percentile
      </p>
    </motion.div>
  );
}
