type Props = { id: string; name?: string; size?: number; className?: string };

// Coloured marks render as images (official artwork). Monochrome marks render as a
// CSS mask so they can inherit the page colour instead of disappearing on black.
const MONO = new Set(["openai", "cursor", "copilot", "ollama", "opencode"]);

export function AgentLogo({ id, name, size = 22, className = "" }: Props) {
  const src = `/agents/${id}.svg`;
  if (MONO.has(id)) {
    return (
      <span
        role="img"
        aria-label={name ?? id}
        className={`inline-block bg-[#EDEEF0] ${className}`}
        style={{
          width: size, height: size,
          maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`,
          maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
          maskSize: "contain", WebkitMaskSize: "contain",
          maskPosition: "center", WebkitMaskPosition: "center",
        }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name ?? id} width={size} height={size}
      className={`object-contain ${className}`} style={{ width: size, height: size }} />
  );
}
