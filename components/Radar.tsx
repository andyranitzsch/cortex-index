import type { Dimension } from "@/lib/types";

const SHORT: Record<string, string> = {
  diversity: "Diversity", vocabulary: "Vocabulary", syntax: "Syntax", questions: "Questions",
  reasoning: "Reasoning", abstraction: "Abstraction", specificity: "Specificity", coherence: "Coherence",
};

export function Radar({ dimensions }: { dimensions: Dimension[] }) {
  const size = 320, cx = size / 2, cy = size / 2, R = 98;
  const n = dimensions.length;
  const pt = (i: number, value: number, radius = R) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = (Math.max(4, value) / 100) * radius;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  };
  const poly = dimensions.map((d, i) => pt(i, d.score).join(",")).join(" ");
  const rings = [25, 50, 75, 100];

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="block h-auto w-full max-w-[320px]" role="img" aria-label="Dimension radar">
      <defs>
        <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(139,92,246,0.45)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0.25)" />
        </linearGradient>
      </defs>
      {rings.map((ring) => (
        <polygon key={ring}
          points={dimensions.map((_, i) => pt(i, ring).join(",")).join(" ")}
          fill="none" stroke="rgba(255,255,255,0.055)" strokeWidth="1" />
      ))}
      {dimensions.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.05)" />;
      })}
      <polygon points={poly} fill="url(#radarFill)" stroke="#A78BFA" strokeWidth="1.5" />
      {dimensions.map((d, i) => {
        const [x, y] = pt(i, d.score);
        return <circle key={d.key} cx={x} cy={y} r="2.6" fill="#EDEEF0" />;
      })}
      {dimensions.map((d, i) => {
        const [lx, ly] = pt(i, 100, R + 22);
        const anchor = lx < cx - 6 ? "end" : lx > cx + 6 ? "start" : "middle";
        return (
          <text key={d.key} x={lx} y={ly + 3} textAnchor={anchor}
            fontSize="9.5" fill="#6E747E" style={{ letterSpacing: "0.04em" }}>
            {SHORT[d.key] ?? d.label}
          </text>
        );
      })}
    </svg>
  );
}
