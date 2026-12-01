import type { Dimension } from "@/lib/types";

export function DimensionRow({ d, index }: { d: Dimension; index: number }) {
  return (
    <div className="rise border-t border-hair py-5" style={{ animationDelay: `${index * 45}ms` }}>
      <div className="flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-medium text-white">{d.label}</h3>
            <span className="mono text-[10px] uppercase tracking-widest text-mute">
              weight {(d.weight * 100).toFixed(0)}%
            </span>
          </div>
          <p className="mono mt-1 text-[12px] text-mute">{d.detail}</p>
        </div>
        <span className="mono shrink-0 text-[22px] font-semibold tabular-nums text-white">{d.score}</span>
      </div>
      <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full"
          style={{
            width: `${d.score}%`,
            background: "linear-gradient(90deg,#22D3EE,#8B5CF6)",
            transition: "width 700ms cubic-bezier(.2,.7,.3,1)",
          }}
        />
      </div>
      {d.evidence ? (
        <blockquote className="mt-3 border-l border-white/10 pl-3 text-[13px] leading-relaxed text-[#B4B8C0]">
          “{d.evidence}”
        </blockquote>
      ) : null}
    </div>
  );
}
