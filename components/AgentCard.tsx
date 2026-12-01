type Props = { name: string; blurb: string; mark: React.ReactNode; formats: string };

export function AgentCard({ name, blurb, mark, formats }: Props) {
  return (
    <div className="card group relative overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.03]">
          {mark}
        </div>
        <span className="mono rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-widest text-mute">
          {formats}
        </span>
      </div>
      <h3 className="mt-4 text-[15px] font-medium text-white">{name}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-mute">{blurb}</p>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );
}
