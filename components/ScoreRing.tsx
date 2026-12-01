// Ring geometry is expressed in the viewBox; the wrapper sizes it. The score/band
// overlay is absolutely centered on the ring box so it can never drift from the arc.
const VIEWBOX = 196;
const RING_R = 74;
const RING_STROKE = 10;

export function ScoreRing({ score, band }: { score: number; band: string }) {
  const c = 2 * Math.PI * RING_R;
  const pct = Math.max(0, Math.min(1, (score - 40) / 120));
  return (
    <div className="relative flex h-[168px] w-[168px] shrink-0 items-center justify-center sm:h-[196px] sm:w-[196px]">
      <svg viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} className="block h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <circle cx={VIEWBOX / 2} cy={VIEWBOX / 2} r={RING_R} stroke="rgba(255,255,255,0.06)" strokeWidth={RING_STROKE} fill="none" />
        <circle
          cx={VIEWBOX / 2} cy={VIEWBOX / 2} r={RING_R} fill="none" stroke="url(#ring)" strokeWidth={RING_STROKE}
          strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`}
          style={{ transition: "stroke-dasharray 900ms cubic-bezier(.2,.7,.3,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="mono text-[44px] font-semibold leading-none tracking-tightest text-white sm:text-[52px]">{score}</span>
        <span className="mt-1.5 text-[11px] uppercase leading-none tracking-[0.18em] text-mute">{band}</span>
      </div>
    </div>
  );
}
