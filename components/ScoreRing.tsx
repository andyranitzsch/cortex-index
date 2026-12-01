export function ScoreRing({ score, band }: { score: number; band: string }) {
  const r = 74;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, (score - 40) / 120));
  return (
    <div className="relative flex h-[196px] w-[196px] items-center justify-center">
      <svg width="196" height="196" className="-rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <circle cx="98" cy="98" r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="10" fill="none" />
        <circle
          cx="98" cy="98" r={r} fill="none" stroke="url(#ring)" strokeWidth="10"
          strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`}
          style={{ transition: "stroke-dasharray 900ms cubic-bezier(.2,.7,.3,1)" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="mono text-[52px] font-semibold leading-none tracking-tightest text-white">{score}</span>
        <span className="mt-1 text-[11px] uppercase tracking-[0.18em] text-mute">{band}</span>
      </div>
    </div>
  );
}
